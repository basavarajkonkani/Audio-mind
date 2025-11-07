# Install OpenAI Whisper

Your system uses conda, so install Whisper using pip within conda:

## Option 1: Install in conda base environment (Recommended)
```bash
conda activate base
pip install openai-whisper
```

## Option 2: Create a dedicated conda environment
```bash
# Create new environment
conda create -n audiomind python=3.11 -y
conda activate audiomind

# Install Whisper
pip install openai-whisper

# Update backend/.env to use this Python
# PYTHON_PATH=/Users/basavarajgm/opt/anaconda3/envs/audiomind/bin/python
```

## Verify Installation
```bash
python3 -c "import whisper; print('✅ Whisper installed successfully')"
```

## After Installation
Run the verification script:
```bash
./verify-complete-setup.sh
```
