import { useState } from 'react';
import api from '../../lib/api';

interface BulkImportProps {
  showId: string;
  onImportComplete: () => void;
}

export default function BulkImport({ showId, onImportComplete }: BulkImportProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preview, setPreview] = useState<any[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setSuccess('');
      previewFile(selectedFile);
    }
  };

  const previewFile = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim());

      // Preview first 5 rows
      const previewData = lines.slice(1, 6).map(line => {
        const values = line.split(',');
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = values[index]?.trim() || '';
        });
        return obj;
      });

      setPreview(previewData);
    } catch (err) {
      setError('Failed to preview file');
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('showId', showId);

      const token = localStorage.getItem('token');
      const response = await api.post('/admin/bulk-import-episodes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      setSuccess(`Successfully imported ${(response.data as any).importedCount} episodes`);
      onImportComplete();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to import episodes');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = 'seasonNumber,episodeNumber,title,description,airDate,duration\n1,1,Episode 1,Description of episode 1,2024-01-01,24\n1,2,Episode 2,Description of episode 2,2024-01-08,24';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'episodes_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-600">
      <h3 className="text-lg font-semibold mb-4">Bulk Import Episodes</h3>

      <div className="mb-4">
        <button
          onClick={downloadTemplate}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
        >
          Download CSV Template
        </button>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Upload CSV/Excel File</label>
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>

      {preview.length > 0 && (
        <div className="mb-4">
          <h4 className="text-md font-semibold mb-2">Preview (First 5 rows)</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-gray-50 dark:bg-gray-700 rounded">
              <thead>
                <tr>
                  {Object.keys(preview[0]).map(header => (
                    <th key={header} className="px-4 py-2 border-b text-left">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, index) => (
                  <tr key={index}>
                    {Object.values(row).map((value: any, i) => (
                      <td key={i} className="border px-4 py-2">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && <div className="text-red-600 mb-2">{error}</div>}
      {success && <div className="text-green-600 mb-2">{success}</div>}

      <div className="flex space-x-2">
        <button
          onClick={handleImport}
          disabled={!file || loading}
          className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded transition-colors"
        >
          {loading ? 'Importing...' : 'Import Episodes'}
        </button>
      </div>

      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        <p><strong>CSV Format:</strong></p>
        <ul className="list-disc list-inside mt-1">
          <li>seasonNumber: Number (required)</li>
          <li>episodeNumber: Number (required)</li>
          <li>title: String (optional)</li>
          <li>description: String (optional)</li>
          <li>airDate: Date (YYYY-MM-DD, optional)</li>
          <li>duration: Number in minutes (optional)</li>
        </ul>
      </div>
    </div>
  );
}
