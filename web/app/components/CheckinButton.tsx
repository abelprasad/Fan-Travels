"use client";

import { useState } from "react";
import { MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { createCheckin } from "../../lib/api";
import { useToast } from "../../lib/toast-context";

type CheckinButtonProps = {
  siteId: number;
  siteName: string;
};

export function CheckinButton({ siteId, siteName }: CheckinButtonProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [alreadyCheckedIn, setAlreadyCheckedIn] = useState(false);
  const { addToast } = useToast();

  const handleCheckin = async () => {
    setLoading(true);

    // Get user's GPS location
    if (!navigator.geolocation) {
      addToast("Geolocation is not supported by your browser", "error");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await createCheckin({
            site_id: siteId,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setSuccess(true);
          setAlreadyCheckedIn(true);
          addToast(`Successfully checked in to ${siteName}!`, "success");
          setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Failed to check in";
          if (message.includes("already checked in")) {
            setAlreadyCheckedIn(true);
            addToast("You've already checked in here!", "warning");
          } else {
            addToast(message, "error");
          }
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        const message =
          err.code === 1
            ? "Please enable location permissions to check in"
            : "Unable to get your location";
        addToast(message, "error");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  if (alreadyCheckedIn) {
    return (
      <div className="flex items-center gap-3 px-6 py-3 rounded-xl bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800">
        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
        <span className="text-sm font-medium text-green-700 dark:text-green-300">
          Checked in to {siteName}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleCheckin}
        disabled={loading}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 dark:bg-blue-500 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Getting location...
          </>
        ) : success ? (
          <>
            <CheckCircle2 className="w-5 h-5" />
            Checked in!
          </>
        ) : (
          <>
            <MapPin className="w-5 h-5" />
            Check In Here
          </>
        )}
      </button>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        We'll use your GPS location to verify your visit
      </p>
    </div>
  );
}
