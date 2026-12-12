use std::ops::Deref;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

struct State<T> {
    value: Option<Arc<T>>,
    last_used: Instant,
}

/// The cache owns one model. Leases keep it alive throughout inference.
pub(super) struct LazyModel<T> {
    state: Mutex<State<T>>,
}

pub(super) struct ModelLease<'a, T> {
    value: Arc<T>,
    state: &'a Mutex<State<T>>,
}

impl<T> Deref for ModelLease<'_, T> {
    type Target = T;

    fn deref(&self) -> &T {
        &self.value
    }
}

impl<T> Drop for ModelLease<'_, T> {
    fn drop(&mut self) {
        let mut state = self.state.lock().unwrap_or_else(|e| e.into_inner());
        state.last_used = Instant::now();
    }
}

impl<T> LazyModel<T> {
    pub(super) fn new() -> Self {
        Self {
            state: Mutex::new(State {
                value: None,
                last_used: Instant::now(),
            }),
        }
    }

    pub(super) fn get_or_load<E>(
        &self,
        load: impl FnOnce() -> Result<T, E>,
    ) -> Result<ModelLease<'_, T>, E> {
        let mut state = self.state.lock().unwrap_or_else(|e| e.into_inner());
        let value = match &state.value {
            Some(value) => Arc::clone(value),
            None => {
                let value = Arc::new(load()?);
                state.value = Some(Arc::clone(&value));
                value
            }
        };
        state.last_used = Instant::now();
        Ok(ModelLease {
            value,
            state: &self.state,
        })
    }

    /// Skip eviction while loading or while any inference owns a lease.
    pub(super) fn evict_if_idle(&self, idle: Duration) -> bool {
        let Ok(mut state) = self.state.try_lock() else {
            return false;
        };
        let Some(value) = &state.value else {
            return false;
        };
        if Arc::strong_count(value) != 1 || state.last_used.elapsed() < idle {
            return false;
        }

        // Drop under the lock: a replacement cannot load before release finishes.
        drop(state.value.take());
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::Barrier;

    #[test]
    fn construction_does_not_load_the_model() {
        let model = LazyModel::<usize>::new();
        assert!(model.state.lock().unwrap().value.is_none());
        assert!(!model.evict_if_idle(Duration::ZERO));
    }

    #[test]
    fn concurrent_requests_share_one_successful_load() {
        let model = LazyModel::new();
        let barrier = Barrier::new(8);
        let loads = AtomicUsize::new(0);

        std::thread::scope(|scope| {
            for _ in 0..8 {
                scope.spawn(|| {
                    barrier.wait();
                    let value = model
                        .get_or_load(|| {
                            loads.fetch_add(1, Ordering::SeqCst);
                            Ok::<_, ()>(42)
                        })
                        .unwrap();
                    assert_eq!(*value, 42);
                });
            }
        });
        assert_eq!(loads.load(Ordering::SeqCst), 1);
    }

    #[test]
    fn failed_load_can_retry_and_success_is_retained() {
        let model = LazyModel::new();
        assert!(matches!(
            model.get_or_load(|| Err::<usize, _>("offline")),
            Err("offline")
        ));
        assert!(model.state.lock().unwrap().value.is_none());
        assert_eq!(*model.get_or_load(|| Ok::<_, &str>(42)).unwrap(), 42);
        assert_eq!(
            *model.get_or_load::<&str>(|| panic!("already initialized")).unwrap(),
            42
        );
    }

    #[test]
    fn eviction_waits_for_all_active_leases() {
        let model = LazyModel::new();
        let a = model.get_or_load(|| Ok::<_, ()>(42)).unwrap();
        let b = model.get_or_load::<()>(|| panic!("already initialized")).unwrap();
        assert!(!model.evict_if_idle(Duration::ZERO));
        drop(a);
        assert!(!model.evict_if_idle(Duration::ZERO));
        assert_eq!(*b, 42);
        drop(b);
        assert!(model.evict_if_idle(Duration::ZERO));
        assert_eq!(*model.get_or_load(|| Ok::<_, ()>(43)).unwrap(), 43);
    }

    #[test]
    fn release_refreshes_the_idle_clock() {
        let model = LazyModel::new();
        let lease = model.get_or_load(|| Ok::<_, ()>(42)).unwrap();
        model.state.lock().unwrap().last_used =
            Instant::now().checked_sub(Duration::from_secs(120)).unwrap();
        drop(lease);
        assert!(!model.evict_if_idle(Duration::from_secs(60)));
    }

    #[test]
    fn eviction_does_not_block_or_interrupt_initialization() {
        let model = LazyModel::new();
        let lease = model
            .get_or_load(|| {
                assert!(!model.evict_if_idle(Duration::ZERO));
                Ok::<_, ()>(42)
            })
            .unwrap();
        assert_eq!(*lease, 42);
    }

    #[test]
    fn eviction_releases_the_cached_value_exactly_once() {
        struct Counted<'a>(&'a AtomicUsize);
        impl Drop for Counted<'_> {
            fn drop(&mut self) {
                self.0.fetch_add(1, Ordering::SeqCst);
            }
        }
        let drops = AtomicUsize::new(0);
        let model = LazyModel::new();
        let lease = model.get_or_load(|| Ok::<_, ()>(Counted(&drops))).unwrap();
        drop(lease);
        assert_eq!(drops.load(Ordering::SeqCst), 0);
        assert!(model.evict_if_idle(Duration::ZERO));
        assert!(!model.evict_if_idle(Duration::ZERO));
        assert_eq!(drops.load(Ordering::SeqCst), 1);
    }
}
