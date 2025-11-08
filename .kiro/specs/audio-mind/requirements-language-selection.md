# Requirements Document - Language Selection Feature

## Introduction

This document specifies requirements for adding manual language selection to the Audio Mind transcription system. Currently, the Whisper Engine auto-detects language, which can result in incorrect transcriptions when the detected language differs from the actual audio language. This feature enables users to manually specify the source language before transcription, ensuring accurate results for regional languages like Kannada, Tamil, Telugu, and others.

## Glossary

- **Frontend Application**: The React.js-based user interface that runs in the web browser
- **Backend API**: The Node.js Express server that handles HTTP requests and orchestrates transcription
- **Whisper Engine**: The OpenAI Whisper AI model executed via Python subprocess for audio transcription
- **Language Code**: ISO 639-1 two-letter language code (e.g., 'en', 'kn', 'hi')
- **Language Selector**: UI component allowing users to choose transcription language
- **Auto-detect Mode**: Default behavior where Whisper determines language automatically

## Requirements

### Requirement 1

**User Story:** As a user, I want to select the language of my audio before transcription, so that I get accurate results for regional languages

#### Acceptance Criteria

1. THE Frontend Application SHALL provide a language selector dropdown with common languages
2. THE Frontend Application SHALL include languages: English, Hindi, Kannada, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, and Auto-detect
3. WHEN a user selects a language, THE Frontend Application SHALL store the selection in component state
4. THE Frontend Application SHALL display the selected language next to the upload/record buttons
5. THE Frontend Application SHALL default to "Auto-detect" mode if no language is selected

### Requirement 2

**User Story:** As a user, I want the language selection to persist during my session, so that I don't have to reselect it for each transcription

#### Acceptance Criteria

1. WHEN a user selects a language, THE Frontend Application SHALL store the selection in browser localStorage
2. WHEN the Frontend Application loads, THE Frontend Application SHALL restore the previously selected language from localStorage
3. THE Frontend Application SHALL maintain the language selection across multiple transcriptions
4. WHEN a user changes the language, THE Frontend Application SHALL update localStorage immediately
5. THE Frontend Application SHALL provide a visual indicator showing the currently selected language

### Requirement 3

**User Story:** As a user, I want to send the selected language with my transcription request, so that Whisper uses the correct language model

#### Acceptance Criteria

1. WHEN uploading an audio file, THE Frontend Application SHALL include the selected language code in the API request
2. WHEN recording audio, THE Frontend Application SHALL include the selected language code in the API request
3. THE Frontend Application SHALL send language as a form field named "language" in the multipart request
4. IF no language is selected, THE Frontend Application SHALL send "auto" as the language value
5. THE Frontend Application SHALL validate that the language code is a valid ISO 639-1 code before sending

### Requirement 4

**User Story:** As a backend system, I want to receive the language parameter from the frontend, so that I can pass it to the Whisper Engine

#### Acceptance Criteria

1. THE Backend API SHALL accept a "language" field in the POST /api/transcribe request body
2. THE Backend API SHALL validate that the language parameter is a string
3. THE Backend API SHALL pass the language parameter to the Whisper Engine
4. IF the language parameter is "auto" or missing, THE Backend API SHALL omit the language parameter when calling Whisper
5. THE Backend API SHALL log the selected language for each transcription request

### Requirement 5

**User Story:** As a Whisper Engine, I want to receive the language parameter, so that I can transcribe audio in the specified language

#### Acceptance Criteria

1. THE Whisper Engine SHALL accept a language parameter as a command-line argument
2. WHEN a language is specified, THE Whisper Engine SHALL pass the language parameter to the Whisper model transcribe method
3. WHEN language is "auto" or not provided, THE Whisper Engine SHALL allow Whisper to auto-detect the language
4. THE Whisper Engine SHALL return the specified or detected language in the JSON response
5. IF an invalid language code is provided, THE Whisper Engine SHALL return an error message

### Requirement 6

**User Story:** As a user, I want to see which language was used for transcription, so that I can verify the correct language was applied

#### Acceptance Criteria

1. THE Frontend Application SHALL display the detected or specified language in the transcription result
2. THE Frontend Application SHALL show a language badge with the language name (e.g., "Kannada", "English")
3. WHEN displaying transcript history, THE Frontend Application SHALL show the language for each transcript
4. THE Frontend Application SHALL use color coding to distinguish between auto-detected and manually selected languages
5. THE Frontend Application SHALL provide a tooltip explaining the language detection method

### Requirement 7

**User Story:** As a user, I want helpful guidance on when to use manual language selection, so that I understand when auto-detect might fail

#### Acceptance Criteria

1. THE Frontend Application SHALL display a help icon next to the language selector
2. WHEN the help icon is clicked, THE Frontend Application SHALL show a tooltip with guidance
3. THE Frontend Application SHALL recommend manual selection for regional Indian languages
4. THE Frontend Application SHALL explain that auto-detect works well for English, Spanish, French, and other major languages
5. THE Frontend Application SHALL provide examples of when manual selection improves accuracy

### Requirement 8

**User Story:** As a developer, I want the language parameter to be stored with transcripts, so that users can see which language was used historically

#### Acceptance Criteria

1. THE Backend API SHALL store the language parameter in the Transcript Database
2. THE Transcript Database SHALL include a "selectedLanguage" field indicating the user's choice
3. THE Transcript Database SHALL include a "detectedLanguage" field indicating Whisper's detection
4. THE Backend API SHALL return both selectedLanguage and detectedLanguage in API responses
5. WHEN selectedLanguage is "auto", THE Backend API SHALL only populate detectedLanguage

### Requirement 9

**User Story:** As a user, I want the UI to be intuitive and not cluttered, so that language selection doesn't complicate the interface

#### Acceptance Criteria

1. THE Frontend Application SHALL integrate the language selector into the existing upload/record section
2. THE Frontend Application SHALL use a compact dropdown design that doesn't take excessive space
3. THE Frontend Application SHALL position the language selector above or beside the upload button
4. THE Frontend Application SHALL use icons to represent languages where appropriate
5. THE Frontend Application SHALL maintain the current clean, dark-themed aesthetic

### Requirement 10

**User Story:** As a user, I want to quickly switch between common languages, so that I can efficiently transcribe audio in different languages

#### Acceptance Criteria

1. THE Frontend Application SHALL display the most commonly used languages at the top of the dropdown
2. THE Frontend Application SHALL group languages by region (Indian languages, European languages, etc.)
3. THE Frontend Application SHALL provide a search/filter function for the language list
4. THE Frontend Application SHALL show language names in both English and native script (e.g., "Hindi - हिन्दी")
5. THE Frontend Application SHALL support keyboard navigation for language selection
