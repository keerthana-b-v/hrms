"use client"
import "../styles/RegistrationStepper.css"

export default function RegistrationStepper({ steps, currentStep, onStepClick, stepValidation = {} }) {
  return (
    <div className="stepper-sidebar">
      <h3 className="stepper-title">Registration Steps</h3>
      <div className="steps-list">
        {steps.map((step) => (
          <div
            key={step.number}
            className={`step-item ${currentStep === step.number ? "active" : ""} ${
              stepValidation[step.number] ? "completed" : ""
            }`}
            onClick={() => onStepClick(step.number)}
          >
            <div className="step-circle">{stepValidation[step.number] ? "✓" : step.number}</div>
            <span className="step-title">{step.title}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
