
'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// Backend URL
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Booking data structure
type Booking = {
  _id: string;
  equipmentName: string;
  customerEmail: string;
  ownerEmail: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  bookingStatus: string;
};

// Selected booking action
type PendingAction = {
  id: string;
  status: 'Completed' | 'Cancelled';
};

// Get login token
async function getToken(): Promise<string> {
  const tr = await fetch('/api/token', {
    credentials: 'include',
  });

  const t = await tr.json();
  const token = t.token || t.jwt || t.accessToken;

  if (!token) {
    throw new Error('No login token. Please sign in again.');
  }

  return token;
}

// Format date
const fmt = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-GB') : '-';

export default function AdminBookings() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [msg, setMsg] = useState('');

  // Dialog states
  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  const [isUpdating, setIsUpdating] = useState(false);

  // Load bookings
  const load = useCallback(async () => {
    try {
      const token = await getToken();

      const res = await fetch(API + '/admin/bookings', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || 'Request failed');
      }

      setRows(Array.isArray(json) ? json : []);
      setMsg('');
    } catch (e) {
      setMsg((e as Error).message);
    }
  }, []);

  // Load bookings when page opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Update booking status
  const setStatus = async (
    id: string,
    status: string
  ): Promise<boolean> => {
    setIsUpdating(true);

    try {
      const token = await getToken();

      const res = await fetch(`${API}/bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || 'Failed to update booking');
      }

      await load();

      return true;
    } catch (e) {
      setMsg((e as Error).message);
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  // Open confirmation dialog
  const openConfirmation = (
    id: string,
    status: 'Completed' | 'Cancelled'
  ) => {
    setPendingAction({ id, status });
  };

  // Confirm action
  const handleConfirm = async () => {
    if (!pendingAction) return;

    const success = await setStatus(
      pendingAction.id,
      pendingAction.status
    );

    if (success) {
      setPendingAction(null);
    }
  };

  return (
    <div className="p-6">

      <h1 className="mb-4 text-3xl font-bold">
        All Bookings
      </h1>

      {msg && (
        <p className="mb-3 text-sm text-red-600">
          {msg}
        </p>
      )}

      {rows.length === 0 && !msg && (
        <p>No bookings yet.</p>
      )}

      <div className="overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead>
            <tr className="border-b">
              <th className="p-2">Equipment</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Owner</th>
              <th className="p-2">Dates</th>
              <th className="p-2">Total</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((b) => (
              <tr key={b._id} className="border-b">

                <td className="p-2">
                  {b.equipmentName}
                </td>

                <td className="p-2">
                  {b.customerEmail}
                </td>

                <td className="p-2">
                  {b.ownerEmail}
                </td>

                <td className="p-2">
                  {fmt(b.startDate)} - {fmt(b.endDate)}
                </td>

                <td className="p-2">
                  ${b.totalAmount}
                </td>

                <td className="p-2">
                  {b.bookingStatus}
                </td>

                <td className="space-x-2 p-2">

                  {b.bookingStatus === 'Confirmed' && (
                    <>
                      <button
                        onClick={() =>
                          openConfirmation(b._id, 'Completed')
                        }
                        className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
                      >
                        Complete
                      </button>

                      <button
                        onClick={() =>
                          openConfirmation(b._id, 'Cancelled')
                        }
                        className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                      >
                        Cancel
                      </button>
                    </>
                  )}

                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog
        open={!!pendingAction}
        onOpenChange={(open) => {
          if (!open && !isUpdating) {
            setPendingAction(null);
          }
        }}
      >

        <AlertDialogContent>

          <AlertDialogHeader>

            <AlertDialogTitle>
              {pendingAction?.status === 'Completed'
                ? 'Complete Booking?'
                : 'Cancel Booking?'}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {pendingAction?.status === 'Completed'
                ? 'Are you sure you want to mark this booking as completed?'
                : 'Are you sure you want to cancel this booking? This action will update the booking status.'}
            </AlertDialogDescription>

          </AlertDialogHeader>

          <AlertDialogFooter>

            <AlertDialogCancel disabled={isUpdating}>
              Back
            </AlertDialogCancel>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isUpdating}
              className={`rounded-md px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                pendingAction?.status === 'Completed'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isUpdating
                ? 'Processing...'
                : pendingAction?.status === 'Completed'
                  ? 'Confirm Complete'
                  : 'Confirm Cancel'}
            </button>

          </AlertDialogFooter>

        </AlertDialogContent>

      </AlertDialog>

    </div>
  );
}
