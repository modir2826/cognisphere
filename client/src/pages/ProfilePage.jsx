import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { FingerprintCard } from '../components/CognitiveDNA/FingerprintCard';

export const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const [fingerprint, setFingerprint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFingerprint = async () => {
      if (user) {
        try {
          const res = await api.get(`/cognitive/fingerprint/${user._id}`);
          setFingerprint(res.data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchFingerprint();
  }, [user]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <FingerprintCard user={user} fingerprint={fingerprint} />
      </div>
    </div>
  );
};
