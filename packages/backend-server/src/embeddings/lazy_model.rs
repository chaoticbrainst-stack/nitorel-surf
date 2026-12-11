use std::sync::{Mutex, OnceLock};

/// Initialize an expensive shared value only on demand. Failed initialization
/// is not cached, so a later request can retry without restarting the server.
pub(super) struct LazyModel<T> {
    value: OnceLock<T>,
    initialize: Mutex<()>,
}

impl<T> LazyModel<T> {
    pub(super) fn new() -> Self {
        Self {
            value: OnceLock::new(),
            initialize: Mutex::new(()),
        }
    }

    pub(super) fn get_or_load<E>(
        &self,
        load: impl FnOnce() -> Result<T, E>,
    ) -> Result<&T, E> {
        if let Some(value) = self.value.get() {
            return Ok(value);
        }

        let _guard = self
            .initialize
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner());

        // Another request may have initialized the model while we waited.
        if let Some(value) = self.value.get() {
            return Ok(value);
        }

        let value = load()?;
        Ok(self.value.get_or_init(|| value))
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
        assert!(model.value.get().is_none());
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
        assert_eq!(model.get_or_load(|| Err::<usize, _>("offline")), Err("offline"));
        assert!(model.value.get().is_none());
        assert_eq!(model.get_or_load(|| Ok::<_, &str>(42)), Ok(&42));
        assert_eq!(
            model.get_or_load(|| panic!("already initialized")) as Result<&usize, &str>,
            Ok(&42)
        );
    }
}
