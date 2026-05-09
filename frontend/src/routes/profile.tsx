import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";
import { events, savedEvents } from "@/data/mock";
import { EventCard } from "@/components/site/EventCard";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { InterestsDisplay } from "@/components/profile/InterestsDisplay";
import { ProfileCompletion } from "@/components/profile/ProfileCompletion";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { ToastContainer } from "@/lib/toast";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Passport" }] }),
  component: Profile,
});

function Profile() {
  const user = useAuthStore((s) => s.user);
  const { updateProfile } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    // Simulate profile load time
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleSaveProfile = async (data: Partial<any>) => {
    setIsUpdating(true);
    const success = await updateProfile(data);
    setIsUpdating(false);
    return success;
  };

  const saved = events.filter((e) => savedEvents.includes(e.slug)).slice(0, 3);

  // Placeholder stats - can be connected to real API later
  const stats = {
    tickets: savedEvents.length,
    saved: savedEvents.length,
    attended: 0,
  };

  return (
    <>
      <ToastContainer />
      <div className="mx-auto max-w-6xl px-5 py-6 md:py-12">
        {/* Profile Header */}
        <ProfileHeader
          user={user}
          onEditClick={() => setIsEditOpen(true)}
          isLoading={isLoading}
        />

        {/* Profile Completion */}
        {user && !isLoading && (
          <div className="mt-10">
            <ProfileCompletion user={user} />
          </div>
        )}

        {/* Stats */}
        <ProfileStats
          tickets={stats.tickets}
          saved={stats.saved}
          attended={stats.attended}
          isLoading={isLoading}
        />

        {/* Interests */}
        <InterestsDisplay user={user} isLoading={isLoading} />

        {/* Saved Events */}
        <section className="mt-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-semibold">Saved events</h2>
            <Link
              to="/saved"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View all →
            </Link>
          </div>
          {saved.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {saved.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl glass-strong p-12 text-center">
              <p className="text-muted-foreground">No saved events yet</p>
            </div>
          )}
        </section>

        {/* Edit Modal */}
        <EditProfileModal
          user={user}
          isOpen={isEditOpen}
          isLoading={isUpdating}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProfile}
        />
      </div>
    </>
  );
}
