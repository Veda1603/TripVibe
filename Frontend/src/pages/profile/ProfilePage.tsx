import { UserCircle, Mail, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-xl">
      <div className="tv-card rounded-3xl p-8">
        <div className="flex items-center gap-4 pb-6 border-b border-[#ECE8E1]">
          <div className="w-16 h-16 rounded-2xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center">
            <UserCircle className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0F3D3E]">{user?.name}</h1>
            <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-[#14746F]/10 text-[#14746F] text-xs font-bold">
              {user?.role} Account
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-4 text-sm">
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#14746F]" />
            <div>
              <span className="text-xs text-slate-400 block">Registered Email</span>
              <span className="font-semibold text-[#0F3D3E]">{user?.email}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#14746F]" />
            <div>
              <span className="text-xs text-slate-400 block">Authentication</span>
              <span className="font-semibold text-[#0F3D3E]">JWT Stateless Session Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}