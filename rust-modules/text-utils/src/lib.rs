#![deny(clippy::all)]

use napi_derive::napi;
use once_cell::sync::Lazy;
use regex::Regex;
use unicode_normalization::UnicodeNormalization;

static COMBINING_MARKS: Lazy<Regex> = Lazy::new(|| Regex::new(r"[\u{0300}-\u{036F}]").unwrap());
static VIETNAMESE_D: Lazy<Regex> = Lazy::new(|| Regex::new(r"[đĐ]").unwrap());
static NON_ALPHANUMERIC: Lazy<Regex> = Lazy::new(|| Regex::new(r"[^a-z0-9]+").unwrap());
static TRIM_DASH: Lazy<Regex> = Lazy::new(|| Regex::new(r"^-|-$").unwrap());
static PRICE_NUMBER: Lazy<Regex> = Lazy::new(|| Regex::new(r"^\d+(?:\.\d{1,2})?$").unwrap());

/// Slugify a Vietnamese string to URL-safe format
///
/// Examples:
/// - "Trầm Hương" → "tram-huong"
/// - "Áo đầm" → "ao-dam"
/// - "Café ☕" → "cafe"
#[napi]
pub fn slugify(text: String) -> String {
    // 1. NFD normalization (decompose accents)
    let normalized: String = text.nfd().collect();

    // 2. Remove combining marks (accents)
    let no_accents = COMBINING_MARKS.replace_all(&normalized, "");

    // 3. Replace Vietnamese đĐ with d
    let no_vietnamese_d = VIETNAMESE_D.replace_all(&no_accents, "d");

    // 4. Lowercase
    let lowercase = no_vietnamese_d.to_lowercase();

    // 5. Replace non-alphanumeric with dash
    let dashed = NON_ALPHANUMERIC.replace_all(&lowercase, "-");

    // 6. Trim leading/trailing dashes
    TRIM_DASH.replace_all(&dashed, "").to_string()
}

/// Batch slugify multiple strings
#[napi]
pub fn slugify_batch(texts: Vec<String>) -> Vec<String> {
    texts.into_iter().map(slugify).collect()
}

/// Normalize text to NFC (composed form)
///
/// Example: "café" (NFD: 63 61 66 C3 A9) → "café" (NFC: 63 61 66 C3 A9)
#[napi]
pub fn normalize_nfc(text: String) -> String {
    text.nfc().collect()
}

/// Normalize text to NFD (decomposed form)
///
/// Example: "café" → "cafe" + combining acute accent
#[napi]
pub fn normalize_nfd(text: String) -> String {
    text.nfd().collect()
}

/// Batch normalize to NFC
#[napi]
pub fn normalize_nfc_batch(texts: Vec<String>) -> Vec<String> {
    texts.into_iter().map(normalize_nfc).collect()
}

/// Batch normalize to NFD
#[napi]
pub fn normalize_nfd_batch(texts: Vec<String>) -> Vec<String> {
    texts.into_iter().map(normalize_nfd).collect()
}

/// Parse a number string (for prices/quantities)
///
/// Returns NaN for invalid formats.
/// Valid: "123", "123.45", "0.99"
/// Invalid: "123.456", "abc", "12,345"
#[napi]
pub fn parse_number(text: String) -> f64 {
    let trimmed = text.trim();

    if !PRICE_NUMBER.is_match(trimmed) {
        return f64::NAN;
    }

    trimmed.parse::<f64>().unwrap_or(f64::NAN)
}

/// Batch parse numbers
#[napi]
pub fn parse_number_batch(texts: Vec<String>) -> Vec<f64> {
    texts.into_iter().map(parse_number).collect()
}

/// File key normalization (lowercase NFC)
///
/// Used for case-insensitive filename matching
#[napi]
pub fn file_key(text: String) -> String {
    normalize_nfc(text).to_lowercase()
}

/// Batch file key normalization
#[napi]
pub fn file_key_batch(texts: Vec<String>) -> Vec<String> {
    texts.into_iter().map(file_key).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_slugify() {
        assert_eq!(slugify("Trầm Hương".to_string()), "tram-huong");
        assert_eq!(slugify("Áo đầm".to_string()), "ao-dam");
        assert_eq!(slugify("Café ☕".to_string()), "cafe");
        assert_eq!(slugify("Hello World!".to_string()), "hello-world");
        assert_eq!(
            slugify("--multiple---dashes--".to_string()),
            "multiple-dashes"
        );
    }

    #[test]
    fn test_normalize() {
        let text = "café".to_string();
        assert!(normalize_nfc(text.clone()).len() <= text.len());
        assert!(normalize_nfd(text.clone()).len() >= text.len());
    }

    #[test]
    fn test_parse_number() {
        assert_eq!(parse_number("123".to_string()), 123.0);
        assert_eq!(parse_number("123.45".to_string()), 123.45);
        assert_eq!(parse_number("0.99".to_string()), 0.99);
        assert!(parse_number("abc".to_string()).is_nan());
        assert!(parse_number("123.456".to_string()).is_nan());
        assert!(parse_number("12,345".to_string()).is_nan());
    }

    #[test]
    fn test_file_key() {
        assert_eq!(file_key("Test.TXT".to_string()), "test.txt");
        assert_eq!(file_key("Café.jpg".to_string()), "café.jpg");
    }
}
