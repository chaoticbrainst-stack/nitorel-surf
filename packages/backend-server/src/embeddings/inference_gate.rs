use std::num::NonZeroUsize;
use std::sync::{Condvar, Mutex};

/// Bounds simultaneous inference calls without changing their inputs or outputs.
pub(super) struct InferenceGate {
    limit: NonZeroUsize,
    active: Mutex<usize>,
    available: Condvar,
}

pub(super) struct InferencePermit<'a> {
    gate: &'a InferenceGate,
}

impl InferenceGate {
    pub(super) fn new(limit: NonZeroUsize) -> Self {
        Self {
            limit,
            active: Mutex::new(0),
            available: Condvar::new(),
        }
    }

    pub(super) fn acquire(&self) -> InferencePermit<'_> {
        let active = self.active.lock().unwrap_or_else(|e| e.into_inner());
        let mut active = self
            .available
            .wait_while(active, |count| *count >= self.limit.get())
            .unwrap_or_else(|e| e.into_inner());
        *active += 1;
        InferencePermit { gate: self }
    }
}

impl Drop for InferencePermit<'_> {
    fn drop(&mut self) {
        let mut active = self.gate.active.lock().unwrap_or_else(|e| e.into_inner());
        *active -= 1;
        self.gate.available.notify_one();
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::{mpsc, Barrier};
    use std::time::Duration;

    #[test]
    fn concurrent_work_never_exceeds_the_configured_limit() {
        let gate = InferenceGate::new(NonZeroUsize::new(2).unwrap());
        let start = Barrier::new(8);
        let active = AtomicUsize::new(0);
        let peak = AtomicUsize::new(0);
        let completed = AtomicUsize::new(0);
        std::thread::scope(|scope| {
            for _ in 0..8 {
                scope.spawn(|| {
                    start.wait();
                    let _permit = gate.acquire();
                    let count = active.fetch_add(1, Ordering::SeqCst) + 1;
                    peak.fetch_max(count, Ordering::SeqCst);
                    std::thread::yield_now();
                    active.fetch_sub(1, Ordering::SeqCst);
                    completed.fetch_add(1, Ordering::SeqCst);
                });
            }
        });
        assert!(peak.load(Ordering::SeqCst) <= 2);
        assert_eq!(completed.load(Ordering::SeqCst), 8);
        assert_eq!(*gate.active.lock().unwrap(), 0);
    }

    #[test]
    fn waiting_work_resumes_when_permit_is_released() {
        let gate = InferenceGate::new(NonZeroUsize::new(1).unwrap());
        let first = gate.acquire();
        let (tx, rx) = mpsc::channel();
        std::thread::scope(|scope| {
            scope.spawn(|| {
                let _permit = gate.acquire();
                tx.send(()).unwrap();
            });
            assert!(rx.recv_timeout(Duration::from_millis(20)).is_err());
            drop(first);
            rx.recv_timeout(Duration::from_secs(5)).unwrap();
        });
    }

    #[test]
    fn error_path_releases_the_permit() {
        fn fail(gate: &InferenceGate) -> Result<(), &'static str> {
            let _permit = gate.acquire();
            Err("inference failed")
        }
        let gate = InferenceGate::new(NonZeroUsize::new(1).unwrap());
        assert_eq!(fail(&gate), Err("inference failed"));
        assert_eq!(*gate.active.lock().unwrap(), 0);
        let _permit = gate.acquire();
        assert_eq!(*gate.active.lock().unwrap(), 1);
    }

    #[test]
    fn unwinding_releases_the_permit() {
        let gate = InferenceGate::new(NonZeroUsize::new(1).unwrap());
        let result = std::panic::catch_unwind(|| {
            let _permit = gate.acquire();
            panic!("inference panic");
        });
        assert!(result.is_err());
        assert_eq!(*gate.active.lock().unwrap(), 0);
        let _permit = gate.acquire();
        assert_eq!(*gate.active.lock().unwrap(), 1);
    }
}
