import { useState } from 'react';
import { Save } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: {
    nama: string;
    jenis: string;
    berat: number;
    tanggal: string;
  }) => void;
}

export function InputForm({ onSubmit }: InputFormProps) {
  const [nama, setNama] = useState('');
  const [jenis, setJenis] = useState('Plastik');
  const [berat, setBerat] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);

  const jenisOptions = [
    { value: 'Plastik', poin: 10 },
    { value: 'Kardus', poin: 7 },
    { value: 'Kaleng', poin: 12 },
    { value: 'Kaca', poin: 15 },
    { value: 'Kertas', poin: 5 },
  ];

  const selectedJenis = jenisOptions.find(j => j.value === jenis);
  const estimatedPoin = berat ? Math.round(Number(berat) * (selectedJenis?.poin || 0)) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nama && jenis && berat && tanggal) {
      onSubmit({
        nama,
        jenis,
        berat: Number(berat),
        tanggal,
      });
      setNama('');
      setBerat('');
      setTanggal(new Date().toISOString().split('T')[0]);
    }
  };

  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-card-foreground">Input Setoran</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-muted-foreground mb-2">
            Nama Pengguna
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="w-full px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Masukkan nama"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-muted-foreground mb-2">
            Jenis Sampah
          </label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className="w-full px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {jenisOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-muted-foreground mb-2">
            Berat Sampah (kg)
          </label>
          <input
            type="number"
            step="0.1"
            value={berat}
            onChange={(e) => setBerat(e.target.value)}
            className="w-full px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="0.0"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-muted-foreground mb-2">
            Tanggal Setoran
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-ring"
            required
          />
        </div>

        <div className="bg-secondary rounded-lg p-4">
          <p className="text-sm text-secondary-foreground">Estimasi Poin</p>
          <p className="text-2xl font-semibold text-primary mt-1">{estimatedPoin} poin</p>
        </div>

        <button
          type="submit"
          className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          Simpan Setoran
        </button>
      </form>
    </div>
  );
}
