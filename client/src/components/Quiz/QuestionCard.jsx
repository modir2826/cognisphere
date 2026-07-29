import React from 'react';
import { useBehaviorTracker } from '../../hooks/useBehaviorTracker';
import { ConfidenceSlider } from './ConfidenceSlider';

export const QuestionCard = ({ 
  question, 
  onAnswer, 
  currentAnswer, 
  confidence, 
  onConfidenceChange, 
  isSubmitting,
  trackerId
}) => {
  const { ref, sessionLog } = useBehaviorTracker(trackerId);

  // We expose sessionLog to parent if needed, but in this architecture, 
  // the hook internally logs to state. We'll let the parent handle the session log posting.

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 w-full max-w-3xl mx-auto">
      <h3 className="text-xl font-medium text-gray-900 mb-6">{question.question}</h3>
      
      <div className="space-y-3">
        {question.options.map((option, idx) => (
          <label 
            key={idx} 
            className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
              currentAnswer === option 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:bg-gray-50'
            } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={option}
              checked={currentAnswer === option}
              onChange={() => onAnswer(option)}
              disabled={isSubmitting}
              className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
            />
            <span className="ml-3 text-gray-700">{option}</span>
          </label>
        ))}
      </div>

      {currentAnswer && (
        <ConfidenceSlider 
          value={confidence} 
          onChange={onConfidenceChange} 
          disabled={isSubmitting} 
        />
      )}

      {/* Hidden input to attach the behavior tracker */}
      <div className="mt-4">
        <label className="text-xs text-gray-400 block mb-1">Scratchpad (Your typing behavior is analyzed here)</label>
        <textarea
          ref={ref}
          disabled={isSubmitting}
          className="w-full text-sm p-2 border border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500"
          rows="2"
          placeholder="Type any scratch notes here..."
        ></textarea>
      </div>
    </div>
  );
};
