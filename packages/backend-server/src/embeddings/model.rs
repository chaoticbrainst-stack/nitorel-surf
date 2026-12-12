use super::inference_gate::InferenceGate;
use super::lazy_model::LazyModel;
use crate::embeddings::chunking::ContentChunker;
use crate::{BackendError, BackendResult};
use fastembed::{InitOptions, TextEmbedding};
use std::num::NonZeroUsize;
use std::path::{Path, PathBuf};
use std::string::ToString;
use std::time::Duration;
use strum_macros::{Display, EnumString};
use tracing::{error, info, instrument, warn};

#[derive(Display, Debug, EnumString)]
#[strum(serialize_all = "snake_case")]
pub enum EmbeddingModelMode {
    Default,
    EnglishSmall,
    EnglishLarge,
    MultilingualSmall,
    MultilingualLarge,
}

impl From<EmbeddingModelMode> for fastembed::EmbeddingModel {
    fn from(mode: EmbeddingModelMode) -> Self {
        match mode {
            EmbeddingModelMode::Default => fastembed::EmbeddingModel::BGESmallENV15Q,
            EmbeddingModelMode::EnglishSmall => fastembed::EmbeddingModel::BGESmallENV15Q,
            EmbeddingModelMode::EnglishLarge => fastembed::EmbeddingModel::MxbaiEmbedLargeV1Q,
            EmbeddingModelMode::MultilingualSmall => fastembed::EmbeddingModel::MultilingualE5Small,
            EmbeddingModelMode::MultilingualLarge => fastembed::EmbeddingModel::MultilingualE5Large,
        }
    }
}

pub struct EmbeddingModel {
    model_name: fastembed::EmbeddingModel,
    model: LazyModel<TextEmbedding>,
    inference_gate: Option<InferenceGate>,
    cache_dir: PathBuf,
    chunker: ContentChunker,
}

fn new_fastembed_model(
    cache_dir: &Path,
    model_name: fastembed::EmbeddingModel,
    show_download_progress: bool,
) -> BackendResult<TextEmbedding> {
    let options = InitOptions {
        model_name,
        show_download_progress,
        cache_dir: cache_dir.to_path_buf(),
        ..Default::default()
    };

    TextEmbedding::try_new(options).map_err(|e| BackendError::GenericError(e.to_string()))
}

fn configured_inference_gate() -> Option<InferenceGate> {
    let value = std::env::var("NITOREL_EMBEDDING_MAX_CONCURRENT").ok()?;
    match value.parse::<usize>() {
        Ok(0) => None,
        Ok(limit) => {
            info!(max_concurrent = limit, "embedding inference budget enabled");
            NonZeroUsize::new(limit).map(InferenceGate::new)
        }
        Err(_) => {
            warn!("invalid embedding concurrency limit; budget disabled");
            None
        }
    }
}

impl EmbeddingModel {
    pub fn new_remote(cache_dir: &Path, mode: EmbeddingModelMode) -> BackendResult<Self> {
        let model_name: fastembed::EmbeddingModel = mode.into();
        let chunker = ContentChunker::new(2000, 1);

        Ok(Self {
            model_name,
            model: LazyModel::new(),
            inference_gate: configured_inference_gate(),
            cache_dir: cache_dir.to_path_buf(),
            chunker,
        })
    }

    pub(crate) fn evict_if_idle(&self, idle: Duration) -> bool {
        self.model.evict_if_idle(idle)
    }

    pub fn get_embedding_dim(&self) -> usize {
        TextEmbedding::get_model_info(&self.model_name).dim
    }

    #[instrument(level = "debug", skip(self, sentences), fields(count = sentences.len()))]
    pub fn encode(&self, sentences: &[String]) -> BackendResult<Vec<Vec<f32>>> {
        // Acquire before loading the model and cloning the input batch.
        // The model lease drops before the permit, including on errors.
        let _permit = self.inference_gate.as_ref().map(InferenceGate::acquire);
        let model = self.model.get_or_load(|| {
            info!("loading embedding model on first use");
            let model = new_fastembed_model(&self.cache_dir, self.model_name.clone(), false)?;
            info!("embedding model loaded");
            Ok::<TextEmbedding, BackendError>(model)
        })?;
        model.embed(sentences.to_vec(), Some(1)).map_err(|e| {
            error!("Failed to encode {} sentences: {}", sentences.len(), e);
            BackendError::GenericError(format!("Error encoding sentences: {}", e))
        })
    }

    pub fn encode_single(&self, sentence: &str) -> BackendResult<Vec<f32>> {
        self.encode(&[sentence.to_string()])
            .map(|embeddings| embeddings[0].clone())
    }

    pub fn chunk_content(&self, content: &str) -> Vec<String> {
        self.chunker.chunk(content)
    }
}
