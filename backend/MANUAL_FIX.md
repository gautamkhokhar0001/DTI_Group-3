# Manual Fix for tensorflow_datasets Error

## Problem
The error `ModuleNotFoundError: No module named 'tensorflow_datasets'` occurs because:
1. `tf-models-official` import chain requires `tensorflow_datasets`
2. `tensorflow_datasets` requires numpy 2.x
3. TensorFlow 2.15.0 requires numpy < 2.0.0
4. This creates a compatibility conflict

## Solution

### Option 1: Run the Updated setup.bat (Recommended)
The `setup.bat` file has been updated to handle this. Just run:
```bash
setup.bat
```

### Option 2: Manual Installation Steps

If the setup.bat doesn't work, follow these manual steps:

#### Step 1: Activate Virtual Environment
```bash
venv\Scripts\activate
```

#### Step 2: Install tensorflow_datasets with --no-deps
```bash
pip install tensorflow_datasets==4.9.9 --no-deps
```

#### Step 3: Install tensorflow_datasets dependencies manually
```bash
pip install absl-py attrs click dill etils promise protobuf requests tensorflow-metadata toml tqdm importlib_resources
```

#### Step 4: Force numpy back to 1.26.4
```bash
pip uninstall numpy -y
pip install numpy==1.26.4
```

#### Step 5: Reinstall tensorflow_datasets (with --no-deps to avoid numpy upgrade)
```bash
pip install tensorflow_datasets==4.9.9 --force-reinstall --no-deps
```

#### Step 6: Verify Installation
```bash
python -c "import numpy; print(f'NumPy: {numpy.__version__}')"
python -c "from official.projects.movinet.modeling import movinet; print('Success!')"
```

### Option 3: Install Older tensorflow_datasets Version

Try installing an older version that might be compatible with numpy 1.x:

```bash
pip install tensorflow_datasets==4.8.0 --no-deps
pip install absl-py attrs click dill etils promise protobuf requests tensorflow-metadata toml tqdm
pip install numpy==1.26.4 --force-reinstall
```

### Option 4: Use Environment Variable Workaround

If the above doesn't work, you can try setting an environment variable to bypass the import:

1. Create a file `fix_imports.py`:
```python
import sys
# Mock tensorflow_datasets if it fails to import
try:
    import tensorflow_datasets
except ImportError:
    # Create a minimal mock
    class MockTFDS:
        pass
    sys.modules['tensorflow_datasets'] = MockTFDS()
```

2. Import this before importing movinet in `model_loader.py`

### Option 5: Install tensorflow_datasets and Accept numpy 2.x (Not Recommended)

⚠️ **Warning: This may break TensorFlow 2.15.0**

```bash
pip install tensorflow_datasets==4.9.9
# Accept that numpy will be upgraded to 2.x
# This may cause TensorFlow to fail, but tensorflow_datasets will work
```

## Verification

After applying any fix, verify:

```bash
# Check numpy version (should be 1.26.4)
python -c "import numpy; print(numpy.__version__)"

# Test MoViNet import
python -c "from official.projects.movinet.modeling import movinet; print('SUCCESS!')"

# Test server startup
python main.py
```

## Expected Behavior

- NumPy version: `1.26.4` (or any 1.x version)
- MoViNet import: Should work without errors
- Server startup: Should load model successfully

## If Still Not Working

1. **Check if tensorflow_datasets is actually needed:**
   - The import error suggests it is needed by the import chain
   - However, MoViNet might work without it if we can bypass the import

2. **Try installing specific version combinations:**
   ```bash
   pip install tensorflow_datasets==4.8.0
   pip install numpy==1.26.4 --force-reinstall --no-deps
   ```

3. **Check TensorFlow and tf-models-official versions:**
   - Ensure TensorFlow 2.15.0 is installed
   - Ensure tf-models-official 2.15.0 is installed

4. **Alternative: Use Docker or WSL:**
   - Linux environments handle these dependencies better
   - Consider using WSL (Windows Subsystem for Linux) if available

## Quick Fix Command Sequence

Copy and paste this entire sequence:

```bash
venv\Scripts\activate
pip install tensorflow_datasets==4.9.9 --no-deps
pip install absl-py attrs click dill etils promise protobuf requests tensorflow-metadata toml tqdm importlib_resources
pip uninstall numpy -y
pip install numpy==1.26.4
pip install tensorflow_datasets==4.9.9 --force-reinstall --no-deps
python -c "from official.projects.movinet.modeling import movinet; print('SUCCESS!')"
```

