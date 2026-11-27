import medicalImage from "../../assets/images/medical_ai.png";

function MedicalIllustration() {
  return (
    <div className="hidden lg:flex justify-center items-center">
      <img
        src={medicalImage}
        alt="Medical AI"
        className="w-full max-w-xl rounded-3xl drop-shadow-2xl"
      />
    </div>
  );
}

export default MedicalIllustration;