import React from 'react';

export const ConfidenceSlider = ({ value, onChange, disabled }) => {
  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
      <label className="block text-sm font-medium text-gray-700 mb-4">
        How confident are you in this answer?
      </label>
      <input
        type="range"
        min="1"
        max="5"
        step="1"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-2 px-1">
        <span>1 - Guessing</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5 - Very Confident</span>
      </div>
    </div>
  );
};
