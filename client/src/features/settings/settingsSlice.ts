import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getErrorMessage } from '../../services/api';
import { SupportedLanguage, UpdateUserSettingsPayload, UserSettings } from '../../types/models';
import { forceLogout, logoutUser } from '../auth/authSlice';
import { settingsService } from './settingsService';

const LANGUAGE_STORAGE_KEY = 'language';

function getInitialLanguage(): SupportedLanguage {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'ja') {
      return 'ja';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export const fetchSettings = createAsyncThunk<UserSettings, void, { rejectValue: string }>(
  'settings/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await settingsService.getSettings();
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const updateSettings = createAsyncThunk<
  UserSettings,
  UpdateUserSettingsPayload,
  { rejectValue: string }
>('settings/update', async (payload, { rejectWithValue }) => {
  try {
    return await settingsService.updateSettings(payload);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

interface SettingsState {
  data: UserSettings | null;
  language: SupportedLanguage;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: SettingsState = {
  data: null,
  language: getInitialLanguage(),
  loading: false,
  saving: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<SupportedLanguage>) => {
      state.language = action.payload;
      if (state.data) {
        state.data.language = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        if (!state.saving) {
          state.data = action.payload;
          state.language = action.payload.language;
        }
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load preferences.';
      })
      .addCase(updateSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.data = action.payload;
        state.language = action.payload.language;
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Failed to save preferences.';
      })
      .addCase(logoutUser.fulfilled, () => ({ ...initialState, language: 'en' }))
      .addCase(forceLogout, () => ({ ...initialState, language: 'en' }));
  },
});

export const { setLanguage } = settingsSlice.actions;
export default settingsSlice.reducer;
