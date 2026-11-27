"use client";

// Private details page. Guests are sent to sign in.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getEquipmentById } from "@/lib/api/equipment";
import {
  EquipmentDetails,
  getMe,
  checkFavorite,
  addFavorite,
  removeFavoriteById,
} from "@/lib/api/booking";
import BookingModal from "@/components/BookingModal";
import { getErrorMessage } from "@/lib/utils";

// The server also sends the owner info
type Item = EquipmentDetails & { ownerEmail?: string; ownerImage?: string };

export default function EquipmentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [item, setItem] = useState<Item | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Private route: guests go to sign in (after the session has loaded)
  useEffect(() => {
    if (!isPending && !session) router.replace("/signin");
  }, [isPending, session, router]);

  // Load the equipment and the user's role
  useEffect(() => {
    if (!session) return;

    getEquipmentById(id).then((data) => {
      if (!data) setNotFound(true);
      else setItem(data);
    });

    getMe()
      .then(async (me) => {
        setRole(me.role);
        if (me.role === "customer") {
          const res = await checkFavorite(id);
          setFavorite(res.favorite);
        }
      })
      .catch(() => setRole(null));
  }, [id, session]);

  // Add or remove the favorite
  async function toggleFavorite() {
    try {
      if (favorite) await removeFavoriteById(id);
      else await addFavorite(id);
      setFavorite(!favorite);
    } catch (e) {
      alert(getErrorMessage(e, "Could not update favorite"));
    }
  }

  if (isPending || !session) return <p className="p-6">Loading...</p>;
  if (notFound) return <p className="p-6">Equipment not found.</p>;
  if (!item) return <p className="p-6">Loading...</p>;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 p-6 lg:grid-cols-2">
      {/* Left: picture */}
      <img
        src={item.image}
        alt={item.name}
        className="h-80 w-full rounded-lg object-cover lg:h-[420px]"
      />

      {/* Right: information */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-[#f28c28]">
          {item.category}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold">{item.name}</h1>
        <p className="mt-1 text-gray-500">{item.location}</p>

        <p className="mt-4 text-3xl font-bold">
          ${item.rentalPrice}
          <span className="text-base font-normal text-gray-500"> / {item.rentalType}</span>
        </p>

        <p className="mt-4">{item.description}</p>

        <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <li>Brand: {item.brand}</li>
          <li>Model: {item.model}</li>
          <li>Condition: {item.condition}</li>
          <li>Available: {item.quantity}</li>
        </ul>

        {/* Owner information */}
        <div className="mt-5 flex items-center gap-3 rounded-lg border p-3">
          {item.ownerImage ? (
            <img src={item.ownerImage} alt="" className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f28c28] font-bold text-[#111111]">
              {item.ownerName?.[0] ?? "O"}
            </span>
          )}
          <div className="text-sm">
            <p className="font-semibold">{item.ownerName ?? "Owner"}</p>
            <p className="text-gray-500">{item.ownerEmail}</p>
          </div>
        </div>

        <h2 className="mt-5 font-semibold">Rental terms</h2>
        <p className="text-sm text-gray-600">{item.terms}</p>

        {/* Actions: only customers can book and save */}
        <div className="mt-6 flex flex-wrap gap-3">
          {role === "customer" ? (
            <>
              <button onClick={() => setShowModal(true)} className="btn-brand">
                Book Now
              </button>
              <button onClick={toggleFavorite} className="btn-outline">
                {favorite ? "♥ Saved" : "♡ Add to Favorites"}
              </button>
            </>
          ) : (
            role && <p className="text-sm text-gray-500">Only customers can book equipment.</p>
          )}
        </div>
      </div>

      {showModal && <BookingModal item={item} onClose={() => setShowModal(false)} />}
    </div>
  );
}