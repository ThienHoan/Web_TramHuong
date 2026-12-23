#![deny(clippy::all)]

use image::{imageops::FilterType, DynamicImage, ImageFormat};
use napi::bindgen_prelude::*;
use napi_derive::napi;
use std::io::Cursor;

/// Check if buffer has safe raster image signature (JPEG, PNG, or WebP)
#[napi]
pub fn has_safe_raster_signature(buffer: Buffer) -> bool {
    if buffer.len() < 12 {
        return false;
    }

    // JPEG magic bytes: FF D8 FF
    let is_jpeg = buffer[0] == 0xFF && buffer[1] == 0xD8 && buffer[2] == 0xFF;

    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    let is_png = buffer.len() >= 8
        && buffer[0] == 0x89
        && buffer[1] == 0x50
        && buffer[2] == 0x4E
        && buffer[3] == 0x47
        && buffer[4] == 0x0D
        && buffer[5] == 0x0A
        && buffer[6] == 0x1A
        && buffer[7] == 0x0A;

    // WebP magic bytes: RIFF....WEBP
    let is_webp = buffer.len() >= 12
        && buffer[0..4] == *b"RIFF"
        && buffer[8..12] == *b"WEBP";

    is_jpeg || is_png || is_webp
}

/// Fit mode for resizing
#[napi]
pub enum ResizeFit {
    /// Scale to fit inside dimensions, maintaining aspect ratio
    Inside,
    /// Scale to cover dimensions, maintaining aspect ratio (may crop)
    Cover,
    /// Scale to fill dimensions exactly, ignoring aspect ratio
    Fill,
}

/// Image metadata
#[napi(object)]
pub struct ImageMetadata {
    pub width: u32,
    pub height: u32,
    pub format: String,
    pub has_alpha: bool,
}

/// WebP encoding options
#[napi(object)]
pub struct WebpOptions {
    /// Quality: 1-100 (default 80)
    pub quality: Option<u32>,
    /// Effort: 0-6, higher = slower but smaller (not used in this impl)
    pub effort: Option<u32>,
}

/// Resize options
#[napi(object)]
pub struct ResizeOptions {
    /// Fit mode (default: Inside)
    pub fit: Option<ResizeFit>,
    /// Don't enlarge if image is smaller than target
    pub without_enlargement: Option<bool>,
}

/// Image processor
#[napi]
pub struct ImageProcessor {
    image: DynamicImage,
    original_format: ImageFormat,
}

#[napi]
impl ImageProcessor {
    /// Create a new image processor from buffer
    #[napi(constructor)]
    pub fn new(buffer: Buffer) -> Result<Self> {
        // Load image from memory
        let img_result = image::load_from_memory(&buffer);

        match img_result {
            Ok(img) => {
                // Detect original format
                let format = image::guess_format(&buffer)
                    .unwrap_or(ImageFormat::Png);

                Ok(Self {
                    image: img,
                    original_format: format,
                })
            }
            Err(e) => Err(Error::from_reason(format!(
                "Failed to load image: {}",
                e
            ))),
        }
    }

    /// Get image metadata
    #[napi]
    pub fn metadata(&self) -> ImageMetadata {
        let (width, height) = (self.image.width(), self.image.height());
        let format = match self.original_format {
            ImageFormat::Jpeg => "jpeg",
            ImageFormat::Png => "png",
            ImageFormat::WebP => "webp",
            _ => "unknown",
        }
        .to_string();

        let has_alpha = matches!(
            self.image.color(),
            image::ColorType::La8
                | image::ColorType::Rgba8
                | image::ColorType::La16
                | image::ColorType::Rgba16
        );

        ImageMetadata {
            width,
            height,
            format,
            has_alpha,
        }
    }

    /// Resize image
    #[napi]
    pub fn resize(&mut self, width: u32, height: u32, options: Option<ResizeOptions>) -> Result<()> {
        let opts = options.unwrap_or(ResizeOptions {
            fit: Some(ResizeFit::Inside),
            without_enlargement: Some(false),
        });

        let fit = opts.fit.unwrap_or(ResizeFit::Inside);
        let without_enlargement = opts.without_enlargement.unwrap_or(false);

        // Check if we should skip enlargement
        if without_enlargement {
            let (current_width, current_height) = (self.image.width(), self.image.height());
            if current_width <= width && current_height <= height {
                return Ok(());
            }
        }

        let resized = match fit {
            ResizeFit::Inside => {
                // Fit inside, maintain aspect ratio
                self.image.resize(width, height, FilterType::Lanczos3)
            }
            ResizeFit::Cover => {
                // Fill the dimensions, maintain aspect ratio, may crop
                self.image.resize_to_fill(width, height, FilterType::Lanczos3)
            }
            ResizeFit::Fill => {
                // Exact dimensions, ignore aspect ratio
                self.image.resize_exact(width, height, FilterType::Lanczos3)
            }
        };

        self.image = resized;
        Ok(())
    }

    /// Auto-rotate based on EXIF orientation (simplified version)
    #[napi]
    pub fn rotate(&mut self) -> Result<()> {
        // Note: Full EXIF support requires additional crate (exif-rs)
        // For now, this is a no-op placeholder
        // The actual Sharp implementation reads EXIF and rotates accordingly
        Ok(())
    }

    /// Convert to WebP and return buffer
    #[napi]
    pub fn to_webp(&self, options: Option<WebpOptions>) -> Result<Buffer> {
        let opts = options.unwrap_or(WebpOptions {
            quality: Some(80),
            effort: Some(4),
        });

        let quality = opts.quality.unwrap_or(80).min(100).max(1);

        // Convert to RGBA8 for WebP encoding
        let rgba_image = self.image.to_rgba8();
        let (width, height) = rgba_image.dimensions();

        // Encode to WebP using simple lossy encoding
        let encoder = webp::Encoder::from_rgba(&rgba_image, width, height);
        let webp_data = encoder.encode(quality as f32);

        Ok(Buffer::from(webp_data.as_ref()))
    }

    /// Convert to PNG and return buffer
    #[napi]
    pub fn to_png(&self) -> Result<Buffer> {
        let mut buffer = Vec::new();
        let mut cursor = Cursor::new(&mut buffer);

        self.image
            .write_to(&mut cursor, ImageFormat::Png)
            .map_err(|e| Error::from_reason(format!("Failed to encode PNG: {}", e)))?;

        Ok(Buffer::from(buffer))
    }

    /// Convert to JPEG and return buffer
    #[napi]
    pub fn to_jpeg(&self, quality: Option<u32>) -> Result<Buffer> {
        let _q = quality.unwrap_or(80).min(100).max(1);

        let mut buffer = Vec::new();
        let mut cursor = Cursor::new(&mut buffer);

        // Convert to RGB (JPEG doesn't support alpha)
        let rgb_image = DynamicImage::ImageRgb8(self.image.to_rgb8());

        rgb_image
            .write_to(&mut cursor, ImageFormat::Jpeg)
            .map_err(|e| Error::from_reason(format!("Failed to encode JPEG: {}", e)))?;

        Ok(Buffer::from(buffer))
    }

    /// Get buffer in original format
    #[napi]
    pub fn to_buffer(&self) -> Result<Buffer> {
        let mut buffer = Vec::new();
        let mut cursor = Cursor::new(&mut buffer);

        self.image
            .write_to(&mut cursor, self.original_format)
            .map_err(|e| Error::from_reason(format!("Failed to encode image: {}", e)))?;

        Ok(Buffer::from(buffer))
    }
}

// Add webp dependency
use webp;
