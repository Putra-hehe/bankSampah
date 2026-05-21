import { Edit2, Trash2 } from 'lucide-react';

interface Transaction {
  id: string;
  tanggal: string;
  nama: string;
  jenis: string;
  berat: number;
  poin: number;
}

interface TransactionTableProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export function TransactionTable({ transactions, onDelete }: TransactionTableProps) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-card-foreground">Riwayat Setoran</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Tanggal</th>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Nama</th>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Jenis Sampah</th>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Berat (kg)</th>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Poin</th>
              <th className="px-6 py-3 text-left text-sm text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4 text-sm text-card-foreground">{transaction.tanggal}</td>
                <td className="px-6 py-4 text-sm text-card-foreground">{transaction.nama}</td>
                <td className="px-6 py-4 text-sm text-card-foreground">{transaction.jenis}</td>
                <td className="px-6 py-4 text-sm text-card-foreground">{transaction.berat}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-accent text-accent-foreground text-sm font-medium">
                    {transaction.poin} poin
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-card-foreground">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(transaction.id)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-destructive"
                      aria-label={`Hapus setoran ${transaction.nama}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
