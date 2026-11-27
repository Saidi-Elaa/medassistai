import { useState } from "react";
import { apiFetch } from "../services/api";

function BloodTestAnalysis({ goToDashboard }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ============================================================
  // CHOISIR UNE IMAGE
  // ============================================================

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }
        if (file.size > 10 * 1024 * 1024) {
      setError("The image is too large (maximum 10 MB).");
      return;
    }

    setSelectedImage(file);

    const imageUrl =
      URL.createObjectURL(file);

    setPreview(imageUrl);

    setAnalysis(null);
    setError("");
  };

  // ============================================================
  // SUPPRIMER IMAGE
  // ============================================================

  const removeImage = () => {
    setSelectedImage(null);
    setPreview(null);
    setAnalysis(null);
    setError("");
  };

  // ============================================================
  // ANALYSER
  // ============================================================

  const handleAnalyze = async () => {

    if (!selectedImage) {
      setError("Please select a blood test image first.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {

      const formData = new FormData();

      formData.append(
        "image",
        selectedImage
      );

      const response = await apiFetch(
        "/api/medical-assistant/analyze-blood-test",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.error ||
          "The analysis failed."
        );
      }

      if (
        !data ||
        typeof data !== "object" ||
        !data.summary
      ) {

        throw new Error(
          "The AI returned an invalid analysis format."
        );
      }

      setAnalysis(data);

    } catch (err) {

      console.error(
        "Blood test analysis error:",
        err
      );

      setError(
        err.message ||
        "Unable to analyze the blood test."
      );

    } finally {

      setLoading(false);
    }
  };

  // ============================================================
  // COULEUR DU STATUT
  // ============================================================

  const getStatusStyle = (status) => {

    switch (status) {

      case "NORMAL":
        return {
          container:
            "bg-green-50 border-green-200",

          badge:
            "bg-green-100 text-green-700",

          title:
            "text-green-700"
        };

      case "HIGH":
        return {
          container:
            "bg-red-50 border-red-200",

          badge:
            "bg-red-100 text-red-700",

          title:
            "text-red-700"
        };

      case "LOW":
        return {
          container:
            "bg-orange-50 border-orange-200",

          badge:
            "bg-orange-100 text-orange-700",

          title:
            "text-orange-700"
        };

      default:
        return {
          container:
            "bg-gray-50 border-gray-200",

          badge:
            "bg-gray-100 text-gray-600",

          title:
            "text-gray-700"
        };
    }
  };

  return (
    <div
      className="
        min-h-screen
        bg-gradient-to-br
        from-cyan-50
        via-white
        to-blue-100
        pb-12
      "
    >

      {/* ========================================================
          HEADER
      ======================================================== */}

      <header
        className="
          flex
          items-center
          justify-between
          px-8
          py-6
        "
      >

        <button
          type="button"
          onClick={goToDashboard}
          className="
            font-semibold
            text-blue-700
            transition
            hover:text-cyan-600
          "
        >
          ← Dashboard
        </button>

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-gradient-to-br
              from-blue-600
              to-cyan-400
              text-xl
              shadow-md
            "
          >
            🩺
          </div>

          <h1
            className="
              text-2xl
              font-bold
              text-blue-700
            "
          >
            MedAssistAI
          </h1>

        </div>

        <div className="w-20" />

      </header>

      {/* ========================================================
          MAIN
      ======================================================== */}

      <main
        className="
          mx-auto
          flex
          w-full
          max-w-5xl
          flex-col
          items-center
          px-6
          pt-8
        "
      >

        {/* TITLE */}

        <div
          className="
            mb-8
            text-center
          "
        >

          <div
            className="
              mx-auto
              mb-5
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-3xl
              bg-gradient-to-br
              from-blue-500
              to-cyan-400
              text-4xl
              shadow-lg
            "
          >
            🩸
          </div>

          <h2
            className="
              text-4xl
              font-bold
              text-gray-800
            "
          >
            Blood Test Analysis
          </h2>

          <p
            className="
              mx-auto
              mt-3
              max-w-2xl
              text-gray-500
            "
          >
            Upload an image of your blood test
            and MedAssistAI will explain the
            visible results in a simple way.
          </p>

        </div>

        {/* ======================================================
            UPLOAD
        ====================================================== */}

        <div
          className="
            w-full
            rounded-3xl
            border
            border-blue-50
            bg-white
            p-8
            shadow-xl
          "
        >

          {!preview ? (

            <label
              className="
                flex
                min-h-[280px]
                cursor-pointer
                flex-col
                items-center
                justify-center
                rounded-3xl
                border-2
                border-dashed
                border-blue-200
                bg-gradient-to-br
                from-blue-50
                to-cyan-50
                transition
                hover:border-cyan-400
                hover:bg-cyan-50
              "
            >

              <div
                className="
                  mb-5
                  flex
                  h-20
                  w-20
                  items-center
                  justify-center
                  rounded-2xl
                  bg-white
                  text-4xl
                  shadow-md
                "
              >
                📄
              </div>

              <h3
                className="
                  text-lg
                  font-bold
                  text-gray-700
                "
              >
                Upload your blood test
              </h3>

              <p
                className="
                  mt-2
                  text-sm
                  text-gray-400
                "
              >
                Click to choose an image
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-gray-400
                "
              >
                JPG, JPEG or PNG
              </p>

              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleImageChange}
                className="hidden"
              />

            </label>

          ) : (

            <div>

              {/* IMAGE HEADER */}

              <div
                className="
                  mb-5
                  flex
                  items-center
                  justify-between
                "
              >

                <div>

                  <h3
                    className="
                      font-bold
                      text-gray-800
                    "
                  >
                    Blood test image
                  </h3>

                  <p
                    className="
                      mt-1
                      text-xs
                      text-gray-400
                    "
                  >
                    {selectedImage?.name}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={removeImage}
                  className="
                    rounded-xl
                    bg-red-50
                    px-4
                    py-2
                    text-sm
                    font-semibold
                    text-red-500
                    transition
                    hover:bg-red-100
                  "
                >
                  Remove
                </button>

              </div>

              {/* IMAGE */}

              <div
                className="
                  overflow-hidden
                  rounded-2xl
                  border
                  border-gray-200
                  bg-gray-50
                "
              >

                <img
                  src={preview}
                  alt="Blood test preview"
                  className="
                    max-h-[550px]
                    w-full
                    object-contain
                  "
                />

              </div>

              {/* ANALYZE BUTTON */}

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="
                  mt-6
                  w-full
                  rounded-2xl
                  bg-gradient-to-r
                  from-blue-600
                  to-cyan-500
                  px-6
                  py-4
                  font-semibold
                  text-white
                  shadow-lg
                  transition
                  hover:shadow-xl
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >

                {loading
                  ? "Analyzing..."
                  : "🔍 Analyze Blood Test"}

              </button>

            </div>

          )}

        </div>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (

          <div
            className="
              mt-6
              w-full
              rounded-2xl
              border
              border-red-200
              bg-red-50
              p-5
              text-red-700
            "
          >

            <div
              className="
                flex
                items-start
                gap-3
              "
            >

              <span className="text-xl">
                ⚠️
              </span>

              <div>

                <h3
                  className="
                    font-bold
                  "
                >
                  Analysis failed
                </h3>

                <p
                  className="
                    mt-1
                    text-sm
                  "
                >
                  {error}
                </p>

              </div>

            </div>

          </div>

        )}

        {/* ======================================================
            ANALYSIS RESULT
        ====================================================== */}

        {analysis && (

          <div
            className="
              mt-8
              w-full
            "
          >

            {/* RESULT HEADER */}

            <div
              className="
                mb-5
                flex
                items-center
                gap-3
              "
            >

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  bg-blue-100
                  text-2xl
                "
              >
                🩺
              </div>

              <div>

                <h3
                  className="
                    text-2xl
                    font-bold
                    text-gray-800
                  "
                >
                  Analysis Results
                </h3>

                <p
                  className="
                    text-sm
                    text-gray-500
                  "
                >
                  Information based on the visible
                  laboratory values.
                </p>

              </div>

            </div>

            {/* ==================================================
                SUMMARY
            ================================================== */}

            <div
              className="
                mb-6
                rounded-3xl
                border
                border-blue-100
                bg-white
                p-6
                shadow-lg
              "
            >

              <div
                className="
                  mb-3
                  flex
                  items-center
                  gap-2
                "
              >

                <span className="text-xl">
                  💡
                </span>

                <h4
                  className="
                    font-bold
                    text-blue-700
                  "
                >
                  General Summary
                </h4>

              </div>

              <p
                className="
                  leading-7
                  text-gray-600
                "
              >
                {analysis.summary}
              </p>

            </div>

            {/* ==================================================
                RESULTS
            ================================================== */}

            <div
              className="
                space-y-4
              "
            >

              {Array.isArray(analysis.results) &&
                analysis.results.map(
                  (item, index) => {

                    const style =
                      getStatusStyle(
                        item.status
                      );

                    return (

                      <div
                        key={index}
                        className={`
                          rounded-3xl
                          border
                          p-6
                          shadow-sm
                          ${style.container}
                        `}
                      >

                        {/* RESULT TOP */}

                        <div
                          className="
                            flex
                            flex-col
                            gap-3
                            md:flex-row
                            md:items-center
                            md:justify-between
                          "
                        >

                          <h4
                            className={`
                              text-lg
                              font-bold
                              ${style.title}
                            `}
                          >
                            {item.name ||
                              "Laboratory test"}
                          </h4>

                          <span
                            className={`
                              w-fit
                              rounded-full
                              px-4
                              py-1.5
                              text-xs
                              font-bold
                              ${style.badge}
                            `}
                          >
                            {item.status ||
                              "UNKNOWN"}
                          </span>

                        </div>

                        {/* VALUE + REFERENCE */}

                        <div
                          className="
                            mt-5
                            grid
                            grid-cols-1
                            gap-3
                            md:grid-cols-2
                          "
                        >

                          <div
                            className="
                              rounded-2xl
                              bg-white/70
                              p-4
                            "
                          >

                            <p
                              className="
                                text-xs
                                font-semibold
                                uppercase
                                tracking-wide
                                text-gray-400
                              "
                            >
                              Measured Value
                            </p>

                            <p
                              className="
                                mt-1
                                text-xl
                                font-bold
                                text-gray-800
                              "
                            >
                              {item.value ||
                                "Not available"}
                            </p>

                          </div>

                          <div
                            className="
                              rounded-2xl
                              bg-white/70
                              p-4
                            "
                          >

                            <p
                              className="
                                text-xs
                                font-semibold
                                uppercase
                                tracking-wide
                                text-gray-400
                              "
                            >
                              Reference Range
                            </p>

                            <p
                              className="
                                mt-1
                                text-lg
                                font-semibold
                                text-gray-700
                              "
                            >
                              {item.reference ||
                                "Not available"}
                            </p>

                          </div>

                        </div>

                        {/* EXPLANATION */}

                        <div
                          className="
                            mt-4
                            rounded-2xl
                            bg-white/60
                            p-4
                          "
                        >

                          <p
                            className="
                              text-xs
                              font-semibold
                              uppercase
                              tracking-wide
                              text-gray-400
                            "
                          >
                            Explanation
                          </p>

                          <p
                            className="
                              mt-2
                              leading-6
                              text-gray-600
                            "
                          >
                            {item.explanation ||
                              "No explanation available."}
                          </p>

                        </div>

                      </div>
                    );
                  }
                )}

            </div>

            {/* ==================================================
                IMPORTANT POINTS
            ================================================== */}

            {Array.isArray(
              analysis.importantPoints
            ) &&
              analysis.importantPoints.length > 0 && (

                <div
                  className="
                    mt-6
                    rounded-3xl
                    border
                    border-amber-200
                    bg-amber-50
                    p-6
                  "
                >

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >

                    <span className="text-xl">
                      ⚠️
                    </span>

                    <h4
                      className="
                        font-bold
                        text-amber-700
                      "
                    >
                      Important Points
                    </h4>

                  </div>

                  <div
                    className="
                      mt-4
                      space-y-2
                    "
                  >

                    {analysis.importantPoints.map(
                      (point, index) => (

                        <div
                          key={index}
                          className="
                            rounded-xl
                            bg-white/70
                            px-4
                            py-3
                            text-sm
                            text-amber-800
                          "
                        >
                          {point}
                        </div>

                      )
                    )}

                  </div>

                </div>

              )}

            {/* ==================================================
                DISCLAIMER
            ================================================== */}

            <div
              className="
                mt-6
                rounded-2xl
                border
                border-gray-200
                bg-white
                p-5
                text-center
              "
            >

              <p
                className="
                  text-xs
                  leading-5
                  text-gray-400
                "
              >
                MedAssistAI provides general educational
                information based on the visible results.
                It does not provide a diagnosis or replace
                professional medical advice.
              </p>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

export default BloodTestAnalysis;