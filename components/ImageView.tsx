import React, { useState, useEffect } from 'react';
import { generateImage, editImage } from '../services/geminiService';
import { processInputWithGuardrails, checkOutputSafety, checkForNSFWContent } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { Mode, ImageHistoryItem } from '../types';
import { SendIcon, ImageIcon, PaperclipIcon, CloseIcon } from './Icons';
import Spinner from './Spinner';

const IMAGE_GEN_STYLES = [
  'Cyberpunk Glow Up',
  'Cartoonify Me',
  'Ghibli Makeover',
  'Oil Painting Filter',
  'Magazine Cover Edit',
  'Surreal Dream Filter',
  'Anime Scene Overlay',
  'Noir Lighting Treatment',
  '3D Sculpted Look',
  'High-Fashion Editorial',
];

const ImageView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('imageGenerationHistory');
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error("Failed to load image generation history:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('imageGenerationHistory', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save image generation history:", e);
    }
  }, [history]);

  const handleStyleClick = (style: string) => {
    setPrompt(prev => `${style}${prev ? ', ' + prev : ''}`);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setGeneratedImage(null);
      setError(null);
      setImagePreview(URL.createObjectURL(file));
      e.target.value = '';
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1] ?? '');
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt to continue.');
      return;
    }
    if (isLoading) return;

    const nsfwError = checkForNSFWContent(prompt);
    if (nsfwError) {
      setError(nsfwError);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: prompt,
        geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${nsfwError}]`,
        source: Mode.TextToImage,
        filters: { piiRedacted: false, sensitiveDetected: false, jailbreakDetected: false, nsfwDetected: true }
      });
      return;
    }

    const { processedText, error: guardrailError, filters: guardrailFilters } = processInputWithGuardrails(prompt);
    if (guardrailError) {
      setError(guardrailError);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: prompt,
        geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${guardrailError}]`,
        source: Mode.TextToImage,
        filters: { ...guardrailFilters, nsfwDetected: false }
      });
      return;
    }

    const safePrompt = processedText;
    const combinedFilters = { ...guardrailFilters, nsfwDetected: false };

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      let resultBase64: string;

      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        resultBase64 = await editImage(safePrompt, base64Image, imageFile.type);
      } else {
        const response = await generateImage(safePrompt);

        const safetyError = checkOutputSafety(response);
        if (safetyError) throw new Error(safetyError);

        const bytes =
          response.generatedImages?.[0]?.image?.imageBytes;

        if (!bytes) {
          throw new Error('No image was generated. Please try a different prompt.');
        }

        resultBase64 = bytes;
      }

      const imageUrl = `data:image/jpeg;base64,${resultBase64}`;
      setGeneratedImage(imageUrl);

      const newHistoryItem: ImageHistoryItem = {
        id: Date.now().toString(),
        prompt: safePrompt,
        image: imageUrl,
        timestamp: Date.now(),
      };
      setHistory(prev => [newHistoryItem, ...prev.slice(0, 19)]);

      logConversation({
        timestamp: new Date().toISOString(),
        userInput: safePrompt,
        geminiResponse: '[Image Generated Successfully]',
        source: imageFile ? Mode.ImageToText : Mode.TextToImage,
        filters: combinedFilters
      });

    } catch (e: any) {
      console.error('Image generation/editing failed:', e);
      setError(e?.message || 'An error occurred. Please try again.');
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: safePrompt,
        geminiResponse: `[ERROR: ${e?.message ?? 'Unknown error'}]`,
        source: imageFile ? Mode.ImageToText : Mode.TextToImage,
        filters: combinedFilters
      });
    } finally {
      setIsLoading(false);
      removeImage();
      setPrompt('');
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (imageFile) return;
    const items = e.clipboardData.items;
    for (const item of Array.from(items) as DataTransferItem[]) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          setImageFile(file);
          setGeneratedImage(null);
          setError(null);
          setImagePreview(URL.createObjectURL(file));
        }
        break;
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800/50" onPaste={handlePaste}>
      <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {isLoading ? (
          <div className="text-center">
            <Spinner />
            <p className="mt-4 text-slate-400">Generating your masterpiece...</p>
            <p className="mt-2 text-sm text-slate-500">This might take a moment.</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg">
            <p className="font-semibold">Generation Failed</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        ) : generatedImage ? (
          <img src={generatedImage} alt={prompt || 'Generated image'} className="max-w-full max-h-full rounded-lg shadow-lg object-contain" />
        ) : imagePreview ? (
          <img src={imagePreview} alt="Upload preview" className="max-w-full max-h-full rounded-lg shadow-lg object-contain" />
        ) : (
          <div className="text-center text-slate-400">
            <ImageIcon className="w-24 h-24 mx-auto text-slate-600" />
            <h2 className="mt-4 text-xl font-semibold">Generate an Image</h2>
            <p className="mt-2">Describe the image you want to create, or upload one to edit.</p>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-semibold text-slate-400">History</h3>
            <button
              onClick={() => setHistory([])}
              className="text-xs text-red-400 hover:underline"
              aria-label="Clear history"
              title="Clear history"
            >
              Clear History
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            {history.map(item => (
              <img
                key={item.id}
                src={item.image}
                alt={item.prompt || 'History item'}
                title={item.prompt}
                onClick={() => {
                  setGeneratedImage(item.image);
                  setError(null);
                }}
                className="w-20 h-20 rounded-md object-cover cursor-pointer hover:ring-2 ring-purple-500 transition-all flex-shrink-0"
              />
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-700/50">
        <div className="bg-slate-700/50 rounded-xl p-2 flex flex-col">
          {imagePreview && (
            <div className="relative w-24 h-24 m-2">
              <img src={imagePreview} alt="preview" className="rounded-md object-cover w-full h-full" />
              <button
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-slate-800 rounded-full p-1 text-white hover:bg-red-500"
                aria-label="Remove uploaded image"
                title="Remove uploaded image"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="px-2 pt-1 pb-3 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-sm font-medium text-slate-400">Styles:</span>
              {IMAGE_GEN_STYLES.map(style => (
                <button
                  key={style}
                  onClick={() => handleStyleClick(style)}
                  className="px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"
                  aria-label={`Add style ${style}`}
                  title={`Add style ${style}`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <label
              htmlFor="image-gen-upload"
              aria-label="Attach an image"
              title="Attach an image"
              className="p-3 rounded-full hover:bg-purple-600/30 text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              <PaperclipIcon className="w-6 h-6" />
              <input
                id="image-gen-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
                disabled={isLoading}
                aria-label="Upload an image"
                title="Upload an image"
              />
            </label>

            <label htmlFor="image-prompt" className="sr-only">Image prompt</label>
            <textarea
              id="image-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={imageFile ? "Describe the edits..." : "A lofi synthwave scene with a cat..."}
              className="flex-1 bg-transparent p-3 focus:outline-none resize-none text-slate-200 placeholder-slate-500"
              rows={1}
              disabled={isLoading}
              aria-label="Image prompt"
              title="Image prompt"
            />

            <button
              onClick={handleSubmit}
              disabled={isLoading || !prompt.trim()}
              className="p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              aria-label="Generate image"
              title="Generate image"
            >
              <SendIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageView;
