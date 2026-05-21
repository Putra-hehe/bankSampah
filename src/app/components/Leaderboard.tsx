import { Trophy, Medal } from 'lucide-react';

interface LeaderboardUser {
  rank: number;
  nama: string;
  poin: number;
}

interface LeaderboardProps {
  users: LeaderboardUser[];
}

export function Leaderboard({ users }: LeaderboardProps) {
  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-orange-600 text-white';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-card-foreground">Peringkat Pengguna</h3>
      </div>

      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.rank}
            className="flex items-center justify-between p-4 rounded-lg bg-secondary hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${getRankColor(user.rank)}`}>
                {user.rank}
              </div>
              <div>
                <p className="font-medium text-card-foreground">{user.nama}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Medal className="w-4 h-4 text-primary" />
              <span className="font-semibold text-primary">{user.poin}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
