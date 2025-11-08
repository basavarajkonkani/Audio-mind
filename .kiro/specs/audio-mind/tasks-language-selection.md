# Implementation Plan - Language Selection Feature

- [ ] 1. Update database schema and run migration
  - Add `selectedLanguage` field to Transcript model with default value 'auto'
  - Create migration script to update existing transcripts with selectedLanguage: 'auto'
  - Run migration against database
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 2. Create LanguageSelector component
  - [ ] 2.1 Create component file with language list and state management
    - Define LANGUAGES array with Indian and major world languages
    - Implement component state for selectedLanguage, isOpen, searchQuery
    - Add localStorage integration to persist language selection
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [ ] 2.2 Implement dropdown UI with search and grouping
    - Create dropdown button with current language display
    - Build dropdown menu with search input
    - Group languages by region (Indian, Major)
    - Add keyboard navigation support
    - Style with dark theme and pink accents
    - _Requirements: 1.5, 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_
  
  - [ ] 2.3 Add help tooltip for language selection guidance
    - Create help icon component
    - Implement tooltip with guidance text
    - Explain when to use manual vs auto-detect
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 3. Update AudioUploader component to include language
  - Add selectedLanguage prop to component
  - Modify uploadFile method to include language in FormData
  - Pass language parameter in POST request to /api/transcribe
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 4. Update RecordAudio component to include language
  - Add selectedLanguage prop to component
  - Modify sendRecording method to include language in FormData
  - Pass language parameter in POST request to /api/transcribe
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 5. Update TranscriptionResult component to display language
  - Add selectedLanguage to transcript prop type
  - Create language badge UI component
  - Display auto-detected vs manually selected language with different styling
  - Add getLanguageName helper function
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 6. Update App component with language state
  - Add selectedLanguage state with default 'auto'
  - Integrate LanguageSelector component in layout
  - Pass selectedLanguage prop to AudioUploader and RecordAudio
  - Update layout to position language selector above upload section
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 7. Update backend API route to accept language parameter
  - [ ] 7.1 Modify POST /api/transcribe route handler
    - Extract language from req.body
    - Validate language code against whitelist
    - Return 400 error for invalid language codes
    - Pass language to WhisperService.transcribe method
    - Log selected language in request logs
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ] 7.2 Update transcript save logic
    - Save selectedLanguage field to database
    - Include selectedLanguage in API response
    - Ensure both selectedLanguage and detectedLanguage are returned
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 8. Update WhisperService to pass language to Python
  - Modify transcribe method signature to accept language parameter
  - Build args array with language argument when not 'auto'
  - Pass language as third argument to Python script
  - Update logging to include selectedLanguage
  - _Requirements: 4.3, 4.4, 4.5_

- [ ] 9. Update Python transcription script
  - [ ] 9.1 Modify script to accept language argument
    - Add language parameter to command-line arguments
    - Parse language from sys.argv[2] if provided
    - Pass to transcribe_audio function
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [ ] 9.2 Update transcribe_audio function
    - Accept language parameter
    - Validate language code against supported languages list
    - Pass language to model.transcribe() when specified
    - Use auto-detect when language is None or 'auto'
    - Return error for invalid language codes
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 10. Update TranscriptHistory component to show language
  - Display language badge for each transcript in history
  - Show selectedLanguage if not 'auto', otherwise show detectedLanguage
  - Use consistent badge styling with TranscriptionResult
  - _Requirements: 6.1, 6.2, 6.3_

- [ ] 11. Update GET /api/transcripts to include language fields
  - Ensure selectedLanguage and language fields are included in response
  - Update response serialization to include both fields
  - _Requirements: 8.4, 8.5_
