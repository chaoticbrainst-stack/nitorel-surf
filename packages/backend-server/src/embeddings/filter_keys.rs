use std::collections::HashSet;

// Small lists avoid allocating a hash table; larger lists avoid linear scans.
const LINEAR_LIMIT: usize = 32;

pub(super) enum FilterKeys<'a> {
    Linear(&'a [u64]),
    Indexed(HashSet<u64>),
}

impl<'a> FilterKeys<'a> {
    pub(super) fn new(keys: &'a [u64]) -> Self {
        if keys.len() <= LINEAR_LIMIT {
            Self::Linear(keys)
        } else {
            Self::Indexed(keys.iter().copied().collect())
        }
    }

    pub(super) fn contains(&self, key: u64) -> bool {
        match self {
            Self::Linear(keys) => keys.contains(&key),
            Self::Indexed(keys) => keys.contains(&key),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_and_small_filters_preserve_membership() {
        for keys in [vec![], vec![0, 1, 1, u64::MAX]] {
            let filter = FilterKeys::new(&keys);
            assert!(matches!(&filter, FilterKeys::Linear(_)));
            for key in [0, 1, 2, u64::MAX] {
                assert_eq!(filter.contains(key), keys.contains(&key));
            }
        }
    }

    #[test]
    fn indexed_filter_preserves_membership_with_duplicates() {
        let mut keys: Vec<u64> = (0..500).map(|key| key * 2).collect();
        keys.extend([0, 2, u64::MAX, u64::MAX]);
        let filter = FilterKeys::new(&keys);
        assert!(matches!(&filter, FilterKeys::Indexed(_)));
        for key in (0..1100).chain([u64::MAX]) {
            assert_eq!(filter.contains(key), keys.contains(&key));
        }
    }

    #[test]
    fn both_sides_of_the_allocation_threshold_are_equivalent() {
        for size in [LINEAR_LIMIT, LINEAR_LIMIT + 1] {
            let keys: Vec<u64> = (0..size as u64).collect();
            let filter = FilterKeys::new(&keys);
            assert_eq!(matches!(&filter, FilterKeys::Indexed(_)), size > LINEAR_LIMIT);
            for key in 0..(size as u64 + 2) {
                assert_eq!(filter.contains(key), keys.contains(&key));
            }
        }
    }
}
