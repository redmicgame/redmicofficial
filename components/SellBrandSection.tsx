import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { BusinessAcquisitionOffer, BusinessBrand } from '../types';
import {
  ACQUIRING_COMPANIES,
  buildAcquirerBlackLogoUrl,
  calculateBrandTotalValue,
  formatAcquisitionHeadlineAmount,
  getEligibleAcquirersForBrand,
} from '../utils/businessAcquisitionUtils';
import ConfirmationModal from './ConfirmationModal';
import BanknotesIcon from './icons/BanknotesIcon';
import BriefcaseIcon from './icons/BriefcaseIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface PendingSaleConfirmation {
  business: BusinessBrand;
  offer: BusinessAcquisitionOffer;
}

export const SellBrandSection: React.FC = () => {
  const { gameState, dispatch } = useGame();
  const activeArtistId = gameState.activeArtistId;
  const artistData = activeArtistId ? gameState.artistsData[activeArtistId] : null;
  const businesses: BusinessBrand[] = artistData?.businesses || [];

  const [pendingConfirm, setPendingConfirm] = useState<PendingSaleConfirmation | null>(null);

  const activeSellableBrands = businesses.filter(
    (b) => b.llcStatus === 'approved' && !b.acquiredBy && b.products && b.products.length > 0
  );
  const acquiredBrands = businesses.filter((b) => Boolean(b.acquiredBy));

  // Automatically generate offers if any sellable brand has zero pending offers yet
  useEffect(() => {
    const needsOffers = activeSellableBrands.some((b) => {
      const eligible = getEligibleAcquirersForBrand(b);
      if (eligible.length === 0) return false;
      const pending = (b.acquisitionOffers || []).filter((o) => o.status === 'pending');
      return pending.length === 0 && !b.acquisitionOffers;
    });
    if (needsOffers) {
      dispatch({ type: 'SOLICIT_BUSINESS_ACQUISITION_OFFERS' });
    }
  }, [activeSellableBrands, dispatch]);

  const totalExitProceeds = acquiredBrands.reduce(
    (acc, b) => acc + (b.acquiredBy?.price || 0),
    0
  );

  return (
    <div className="space-y-6">
      <ConfirmationModal
        isOpen={Boolean(pendingConfirm)}
        onClose={() => setPendingConfirm(null)}
        onConfirm={() => {
          if (!pendingConfirm) return;
          dispatch({
            type: 'ACCEPT_BUSINESS_ACQUISITION',
            payload: {
              businessId: pendingConfirm.business.id,
              offerId: pendingConfirm.offer.id,
            },
          });
          setPendingConfirm(null);
        }}
        title={
          pendingConfirm
            ? `Sell ${pendingConfirm.business.name} to ${pendingConfirm.offer.companyName}?`
            : 'Confirm Acquisition'
        }
        message={
          pendingConfirm
            ? `${pendingConfirm.offer.companyName} will acquire ${pendingConfirm.business.name} (including brand IP, inventory, and treasury) for $${pendingConfirm.offer.offerAmount.toLocaleString()} (+${pendingConfirm.offer.premiumPercent}% above estimated total value). The full buyout amount will be wired directly to your personal funds and announced on Pop Base.`
            : ''
        }
        confirmText={
          pendingConfirm
            ? `Accept $${pendingConfirm.offer.offerAmount.toLocaleString()} Buyout`
            : 'Accept'
        }
        cancelText="Keep Brand"
      />

      {/* Acquisition Market Summary */}
      <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <span>Brand Acquisitions & Corporate Exits</span>
          </h2>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            Strategic conglomerates acquire launched brands for <span className="text-emerald-400 font-bold">25% to 400% above total brand value</span> depending on industry fit, revenue, hype, and market timing.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {acquiredBrands.length > 0 && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                Total Exit Proceeds
              </span>
              <span className="text-sm font-black text-white">
                ${totalExitProceeds.toLocaleString()}
              </span>
            </div>
          )}

          {activeSellableBrands.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'SOLICIT_BUSINESS_ACQUISITION_OFFERS' })}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              Solicit Fresh Bids
            </button>
          )}
        </div>
      </div>

      {/* Active Sellable Brands */}
      {activeSellableBrands.length > 0 ? (
        <div className="space-y-5">
          {activeSellableBrands.map((brand) => {
            const estimatedValue = calculateBrandTotalValue(brand, artistData);
            const eligibleCompanies = getEligibleAcquirersForBrand(brand);
            const pendingOffers = (brand.acquisitionOffers || []).filter(
              (o) => o.status === 'pending'
            );

            return (
              <div
                key={brand.id}
                className="rounded-2xl bg-zinc-950/85 border border-zinc-800 p-4 sm:p-5 space-y-4 shadow-xl"
              >
                {/* Brand Valuation Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-xl bg-zinc-900 border border-zinc-700 overflow-hidden shrink-0 flex items-center justify-center">
                      {brand.logoUrl ? (
                        <img
                          src={brand.logoUrl}
                          alt={brand.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-amber-400 font-black text-lg">
                          {brand.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-black text-white">{brand.name}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                          {brand.categoryDisplayName || brand.category || 'Consumer Brand'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Revenue: ${brand.totalRevenue.toLocaleString()} &bull; Treasury: $
                        {brand.treasuryFunds.toLocaleString()} &bull; Hype: {brand.brandHype || 0}/100
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 px-4 py-2.5 rounded-xl">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <BanknotesIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                        Est. Brand Total Value
                      </span>
                      <span className="text-base font-black text-amber-400">
                        ${estimatedValue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Available Acquisition Offers */}
                {eligibleCompanies.length === 0 ? (
                  <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 text-xs text-zinc-400">
                    No active acquirers match the <strong className="text-white">{brand.categoryDisplayName || brand.category}</strong> sector right now. Strategic buyers target Perfume, Beauty, Skincare, Makeup, Fashion, Footwear, and Eyewear brands.
                  </div>
                ) : pendingOffers.length === 0 ? (
                  <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-zinc-400">
                      All previous offers for {brand.name} were declined or expired. Request new buyout bids from interested buyers ({eligibleCompanies.map((c) => c.name).join(', ')}).
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'SOLICIT_BUSINESS_ACQUISITION_OFFERS',
                          payload: { businessId: brand.id },
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shrink-0 cursor-pointer transition-colors"
                    >
                      Request New Offers
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Available Acquisition Offers ({pendingOffers.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'SOLICIT_BUSINESS_ACQUISITION_OFFERS',
                            payload: { businessId: brand.id },
                          })
                        }
                        className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                      >
                        Refresh Bids
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {pendingOffers.map((offer) => {
                        const companyMeta = ACQUIRING_COMPANIES.find(
                          (c) => c.id === offer.companyId
                        );
                        const blackLogoUrl = buildAcquirerBlackLogoUrl(
                          offer.companyName,
                          companyMeta?.logoStyle
                        );

                        return (
                          <div
                            key={offer.id}
                            className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between gap-3.5"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={blackLogoUrl}
                                alt={offer.companyName}
                                className="w-14 h-14 rounded-lg border border-zinc-700 shrink-0 object-cover bg-black"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="font-black text-sm text-white truncate">
                                    {offer.companyName}
                                  </h4>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0">
                                    +{offer.premiumPercent}% Premium
                                  </span>
                                </div>
                                <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                                  {companyMeta?.description || companyMeta?.tagline}
                                </p>
                              </div>
                            </div>

                            <div className="bg-black/40 border border-zinc-800/80 rounded-lg p-3 flex items-center justify-between text-xs">
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-zinc-500 block font-bold">
                                  Buyout Offer
                                </span>
                                <span className="text-base font-black text-emerald-400">
                                  ${offer.offerAmount.toLocaleString()}
                                </span>
                                <span className="text-[10px] text-zinc-400 block">
                                  ({formatAcquisitionHeadlineAmount(offer.offerAmount)})
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] uppercase tracking-wider text-zinc-500 block font-bold">
                                  Offer Window
                                </span>
                                <span className="text-xs font-bold text-zinc-300">
                                  {offer.expiresWeeksRemaining} wk
                                  {offer.expiresWeeksRemaining === 1 ? '' : 's'} left
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPendingConfirm({ business: brand, offer })}
                                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition-all shadow-md"
                              >
                                Sell Brand &amp; Accept
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  dispatch({
                                    type: 'DECLINE_BUSINESS_ACQUISITION',
                                    payload: {
                                      businessId: brand.id,
                                      offerId: offer.id,
                                    },
                                  })
                                }
                                className="py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 font-bold text-xs cursor-pointer transition-colors"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
            <BriefcaseIcon className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-white">No Active Launched Brands Ready to Sell</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Launch an approved LLC brand with at least one flagship product first. Once your brand is live on the market, acquiring corporations can bid between 25% and 400% above its total value.
          </p>
        </div>
      )}

      {/* Past Corporate Acquisitions / Exits */}
      {acquiredBrands.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <CheckCircleIcon className="w-4 h-4 text-emerald-400" />
            <span>Completed Acquisitions &amp; Exits ({acquiredBrands.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {acquiredBrands.map((b) => {
              const rec = b.acquiredBy!;
              const companyMeta = ACQUIRING_COMPANIES.find((c) => c.id === rec.companyId);
              const blackLogoUrl = buildAcquirerBlackLogoUrl(
                rec.companyName,
                companyMeta?.logoStyle
              );

              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-zinc-950/80 border border-emerald-500/30 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={blackLogoUrl}
                      alt={rec.companyName}
                      className="w-12 h-12 rounded-lg border border-zinc-700 bg-black shrink-0 object-cover"
                    />
                    <div className="min-w-0">
                      <h4 className="font-black text-sm text-white truncate">{b.name}</h4>
                      <p className="text-xs text-zinc-400 truncate">
                        Acquired by <strong className="text-white">{rec.companyName}</strong>
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Year {rec.date.year}, Week {rec.date.week} &bull; +{rec.premiumPercent}% premium
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-bold uppercase text-emerald-400 block">
                      Sold For
                    </span>
                    <span className="text-sm font-black text-white">
                      ${rec.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Strategic Buyers Reference Directory */}
      <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Active Corporate Acquirers Directory
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ACQUIRING_COMPANIES.map((company) => (
            <div
              key={company.id}
              className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center gap-3"
            >
              <img
                src={buildAcquirerBlackLogoUrl(company.name, company.logoStyle)}
                alt={company.name}
                className="w-10 h-10 rounded-lg border border-zinc-700 bg-black shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-black text-white truncate">{company.name}</p>
                <p className="text-[11px] text-zinc-400 truncate">{company.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SellBrandSection;
