import React, { useEffect, useState } from 'react';
import { ShieldCheck, Car, Receipt, ExternalLink, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { toast } from './Toast';

interface VehicleOwnershipLookupProps {
  user?: any;
  onNavigate?: (tab: string) => void;
}

export const VehicleOwnershipLookup: React.FC<VehicleOwnershipLookupProps> = ({ user, onNavigate }) => {
  const [phone, setPhone] = useState(user?.phone || '');
  const [dlNumber, setDlNumber] = useState(user?.driving_license_number || '');
  const [rcNumber, setRcNumber] = useState('');
  const [consent, setConsent] = useState(Boolean(user?.registry_consent_given));
  const [loading, setLoading] = useState(false);
  const [providerStatus, setProviderStatus] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getOwnershipProviderStatus()
      .then((res) => setProviderStatus(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
    if (user?.driving_license_number && !dlNumber) setDlNumber(user.driving_license_number);
  }, [user]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      toast.info('Please sign in first to check your cars and fines.');
      return;
    }
    if (!consent) {
      setError('Please tick the permission box confirming these details belong to you.');
      return;
    }

    try {
      setLoading(true);
      const data = await api.lookupOwnership({
        phone: phone.trim(),
        driving_license_number: dlNumber.trim(),
        rc_number: rcNumber.trim() || undefined,
        consent,
      });
      setResult(data);
      toast.success(`Found ${data.summary.total_vehicles_owned} vehicle(s) and ${data.summary.pending_challans_count} pending fine(s).`);
    } catch (err: any) {
      setError(err.message || 'Could not check records right now.');
    } finally {
      setLoading(false);
    }
  };

  const liveEnabled = Boolean(result?.provider?.live_govt_enabled ?? providerStatus?.provider?.live_govt_enabled);
  const providerLabel = result?.provider?.label || providerStatus?.provider?.label || 'My Account Records';
  const portals: any[] = result?.official_portals || providerStatus?.official_portals || [];

  return (
    <section className="titanium-panel p-6 space-y-5 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A45C] to-transparent opacity-60" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#C9A45C]/15">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#C9A45C]/12 border border-[#C9A45C]/30 flex items-center justify-center text-[#E2C27D] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-2xl text-[#F5EFE6] tracking-wide">
              Check My Vehicles &amp; Fines
            </h2>
            <p className="text-xs text-[#9A8E7D] mt-0.5">
              Enter your mobile number and Driving Licence to see how many vehicles you own and any fines linked to them.
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-[10px] font-mono font-semibold border w-fit ${
            liveEnabled
              ? 'bg-[#4FA07B]/15 text-[#80CFA7] border-[#4FA07B]/35'
              : 'bg-[#D49B4B]/14 text-[#E4B263] border-[#D49B4B]/35'
          }`}
        >
          {providerLabel}
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleLookup} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="input-titanium text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">
              Driving Licence No. *
            </label>
            <input
              type="text"
              required
              value={dlNumber}
              onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
              placeholder="e.g. TS0920190012345"
              className="input-titanium text-sm uppercase font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">
              RC / Plate No. (Optional)
            </label>
            <input
              type="text"
              value={rcNumber}
              onChange={(e) => setRcNumber(e.target.value.toUpperCase())}
              placeholder="e.g. TS09EA4020"
              className="input-titanium text-sm uppercase font-mono"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#C9BFB0] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 accent-[#C9A45C] w-4 h-4 rounded shrink-0"
          />
          <span>
            I confirm this mobile number and Driving Licence belong to me, and I give permission to check my own vehicle and fine records (as required by India&apos;s DPDP Act, 2023).
          </span>
        </label>

        {error && (
          <div className="p-3 rounded-lg bg-[#C25A52]/12 border border-[#C25A52]/35 text-[#E0928C] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading || !user} className="btn-primary text-xs px-5 py-2.5">
            <Search className="w-4 h-4" />
            <span>{loading ? 'Checking...' : 'Check My Cars & Fines'}</span>
          </button>
          {!user && (
            <span className="text-xs text-[#E4B263]">
              Sign in first to save and look up your records.
            </span>
          )}
        </div>
      </form>

      {/* Results Summary */}
      {result && (
        <div className="space-y-4 pt-3 border-t border-[#C9A45C]/15">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="titanium-card p-4 text-center">
              <div className="font-heading text-4xl text-[#E2C27D] font-semibold tabular-nums">
                {result.summary.total_vehicles_owned}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8E7D] mt-1">
                Vehicles Owned
              </div>
            </div>
            <div className="titanium-card p-4 text-center">
              <div className="font-heading text-4xl text-[#E4B263] font-semibold tabular-nums">
                {result.summary.pending_challans_count}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8E7D] mt-1">
                Pending Fines
              </div>
            </div>
            <div className="titanium-card p-4 text-center">
              <div className="font-heading text-4xl text-[#DB7A72] font-semibold tabular-nums">
                ₹{Number(result.summary.pending_challans_amount || 0).toLocaleString()}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8E7D] mt-1">
                Amount Due
              </div>
            </div>
            <div className="titanium-card p-4 text-center">
              <div className="font-heading text-4xl text-[#80CFA7] font-semibold tabular-nums">
                {result.summary.paid_challans_count}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8E7D] mt-1">
                Paid Fines
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#9A8E7D] bg-[#0B0A09]/80 px-3.5 py-2 rounded-lg border border-[#C9A45C]/15">
            <span className="flex items-center gap-1.5 text-[#80CFA7]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Consent logged
            </span>
            <span>Mobile: <strong className="text-[#F5EFE6]">{result.identity.phone_masked}</strong></span>
            <span>DL: <strong className="text-[#F5EFE6]">{result.identity.driving_license_masked}</strong></span>
          </div>

          {result.vehicles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.vehicles.map((v: any) => (
                <div key={v.id} className="p-4 rounded-xl bg-[#0E0C0A] border border-[#C9A45C]/18 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Car className="w-4 h-4 text-[#C9A45C] shrink-0" />
                      <span className="font-mono font-semibold text-sm text-[#E2C27D]">{v.reg_number}</span>
                    </div>
                    <div className="text-xs text-[#F5EFE6] font-medium mt-0.5 truncate">{v.make_model}</div>
                    <div className="text-[11px] text-[#9A8E7D]">{v.vehicle_type} · {v.fuel_type}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-xs font-mono font-bold ${v.pending_challans_count > 0 ? 'text-[#E4B263]' : 'text-[#80CFA7]'}`}>
                      {v.pending_challans_count} pending
                    </div>
                    <div className="text-[11px] font-mono text-[#B9AFA0]">
                      ₹{Number(v.pending_amount || 0).toLocaleString()} due
                    </div>
                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate('challans')}
                        className="text-[10px] text-[#E2C27D] hover:underline mt-1 flex items-center gap-1 ml-auto"
                      >
                        <Receipt className="w-3 h-3" /> View fines
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#0E0C0A] border border-[#C9A45C]/15 text-xs text-[#B9AFA0]">
              No vehicles are saved in your account yet. Add your vehicles in <strong className="text-[#F5EFE6]">My Cars</strong> or connect an official DigiLocker / API Setu partner key on the server for live government lookup.
            </div>
          )}
        </div>
      )}

      {/* Honest Legal Note + Official Govt Portals */}
      <div className="p-4 rounded-xl bg-[#0B0A09]/85 border border-[#C9A45C]/18 space-y-2.5">
        <p className="text-[11px] text-[#B9AFA0] leading-relaxed">
          <strong className="text-[#E2C27D]">How live government fetch works legally:</strong>{' '}
          {providerStatus?.provider?.note ||
            'Under India’s DPDP Act 2023 and MoRTH rules, fetching vehicle ownership from a mobile number or Driving Licence requires user consent and official API Setu / DigiLocker or licensed provider credentials kept safely on the server.'}
        </p>
        {portals.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {portals.map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/25 text-[11px] text-[#E2C27D] flex items-center gap-1.5 transition-colors"
                title={p.purpose}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{p.name.split('(')[0].trim()}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
