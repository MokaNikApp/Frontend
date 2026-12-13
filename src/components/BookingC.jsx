import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Background from "../assets/images/Background.png";
import {
  HiLockClosed,
  HiArrowRight,
  HiOutlineIdentification,
  HiOutlinePhotograph,
  HiOutlineOfficeBuilding,
  HiOutlineUpload,
  HiOutlineCamera,
  HiCheckCircle,
  HiX,
  HiRefresh,
} from "react-icons/hi";
import { useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import { compressImage } from "../lib/utils/compressImage";
import useOnboardingStatus from "../hooks/useOnboardingStatus";

// documentType must match exactly what the backend expects in the URL param
const documents = [
  {
    title: "Mechanic Certification",
    desc: "Take or upload a clear photo of your ASE or equivalent trade certification.",
    icon: <HiOutlineIdentification />,
    buttonText: "Snap Certificate",
    isCamera: true,
    facing: "environment", // back camera for documents
    documentType: "mechanic_certification",
    required: true,
  },
  {
    title: "Government ID",
    desc: "Take or upload a clear photo of your ID card or Passport.",
    icon: <HiOutlineIdentification />,
    buttonText: "Snap ID",
    isCamera: true,
    facing: "environment",
    documentType: "government_id",
    required: true,
  },

  {
    title: "Profile Photo",
    desc: "Take or upload a clear front-facing photo of yourself.",
    icon: <HiOutlinePhotograph />,
    buttonText: "Take Photo",
    isCamera: true,
    facing: "user", // front camera for the selfie
    documentType: "profile_photo",
    required: true,
  },
  {
    title: "Business License",
    desc: "Required if you operate as a registered shop.",
    icon: <HiOutlineOfficeBuilding />,
    buttonText: "Upload Business License",
    isCamera: false,
    documentType: "business_license",
    required: false,
  },
];

// per-document upload state shape: idle | uploading | success | error
const IDLE = "idle";
const UPLOADING = "uploading";
const SUCCESS = "success";
const ERROR = "error";

/* ─── In-page camera (works on desktop and phone) ───────────────────────────── */
const CameraModal = ({
  title,
  facing,
  documentType,
  onCapture,
  onClose,
  onFallback,
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [shot, setShot] = useState(null); // { blob, url }
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  // start the camera whenever there is no captured photo on screen
  useEffect(() => {
    if (shot) return;
    let cancelled = false;
    setReady(false);
    setError(null);

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => setReady(true);
        }
      } catch (err) {
        if (cancelled) return;
        setError(
          err?.name === "NotAllowedError"
            ? "Camera access was blocked. Allow the camera in your browser settings and try again."
            : err?.name === "NotFoundError"
              ? "No camera was found on this device."
              : "Could not start the camera.",
        );
      }
    })();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [shot, facing]);

  // free the photo preview and the camera when the screen closes
  useEffect(
    () => () => {
      stopStream();
    },
    [],
  );
  useEffect(
    () => () => {
      if (shot) URL.revokeObjectURL(shot.url);
    },
    [shot],
  );

  // Esc closes
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => blob && setShot({ blob, url: URL.createObjectURL(blob) }),
      "image/jpeg",
      0.92,
    );
  };

  const usePhoto = () => {
    const file = new File([shot.blob], `${documentType}.jpg`, {
      type: "image/jpeg",
    });
    onCapture(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 sm:items-center sm:p-6"
    >
      <div className="flex flex-col w-full max-w-lg overflow-hidden bg-white shadow-2xl rounded-t-2xl sm:rounded-2xl max-h-[100dvh]">
        {/* header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-800">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="p-1.5 text-gray-500 rounded-full hover:bg-gray-100"
          >
            <HiX size={18} />
          </button>
        </div>

        {/* viewfinder / result */}
        <div className="relative bg-black aspect-[4/3]">
          {error ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center text-white">
              <HiOutlineCamera size={32} className="opacity-70" />
              <p className="text-sm">{error}</p>
              <button
                type="button"
                onClick={onFallback}
                className="px-4 py-2 text-sm font-medium text-[#1D52AF] bg-white rounded-md"
              >
                Use my phone camera instead
              </button>
            </div>
          ) : shot ? (
            <img
              src={shot.url}
              alt="Captured"
              className="object-contain w-full h-full"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`object-cover w-full h-full ${facing === "user" ? "-scale-x-100" : ""}`}
              />
              {/* guide frame */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className={`border-2 border-white/80 ${
                    facing === "user"
                      ? "w-1/2 aspect-[3/4] rounded-full"
                      : "w-[85%] h-[70%] rounded-xl"
                  }`}
                />
              </div>
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-white bg-black/50">
                  Starting camera…
                </div>
              )}
            </>
          )}
        </div>

        {/* tip + actions */}
        <div className="p-4 space-y-3">
          <p className="text-xs text-center text-gray-500">
            {shot
              ? "Check that the photo is clear and everything is readable."
              : facing === "user"
                ? "Face the camera in good light and keep your face inside the oval."
                : "Place the document inside the frame in good light. Avoid glare and shadows."}
          </p>

          {shot ? (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShot(null)}
                className="flex items-center justify-center flex-1 basis-0 gap-2 py-3 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <HiRefresh /> Retake
              </button>
              <button
                type="button"
                onClick={usePhoto}
                className="flex items-center justify-center flex-1 basis-0 gap-2 py-3 text-sm font-semibold text-white bg-[#1D52AF] rounded-lg hover:bg-blue-800"
              >
                <HiCheckCircle /> Use photo
              </button>
            </div>
          ) : (
            !error && (
              <button
                type="button"
                onClick={capture}
                disabled={!ready}
                className="flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold text-white bg-[#1D52AF] rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiOutlineCamera size={18} /> Take photo
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};

const BookingC = ({ currentStep = 3, totalSteps = 5 }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const progressPercentage = (currentStep / totalSteps) * 100;

  const [previews, setPreviews] = useState({}); // { documentType: objectURL }
  const [uploadStatus, setUploadStatus] = useState({}); // { documentType: IDLE|UPLOADING|SUCCESS|ERROR }
  const [uploadErrors, setUploadErrors] = useState({}); // { documentType: string }
  const [submitting, setSubmitting] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(null); // which document the camera is open for

  // ── Coming back later? Mark documents that are already uploaded ──
  const { data: onboarding } = useOnboardingStatus();
  useEffect(() => {
    const saved = onboarding?.review?.documents;
    if (!Array.isArray(saved) || saved.length === 0) return;

    const isRejected = (d) => String(d.status).toLowerCase() === "rejected";

    // never overwrite something the provider is uploading right now
    setUploadStatus((prev) => {
      const next = { ...prev };
      saved.forEach((d) => {
        if (!next[d.type]) next[d.type] = isRejected(d) ? ERROR : SUCCESS;
      });
      return next;
    });
    setUploadErrors((prev) => {
      const next = { ...prev };
      saved.forEach((d) => {
        if (isRejected(d) && !next[d.type])
          next[d.type] = "This document was rejected. Please upload a new one.";
      });
      return next;
    });
    setPreviews((prev) => {
      const next = { ...prev };
      saved.forEach((d) => {
        const isPdf = /\.pdf($|\?)/i.test(d.fileUrl || d.fileName || "");
        if (!next[d.type] && d.fileUrl && !isPdf) next[d.type] = d.fileUrl;
      });
      return next;
    });
  }, [onboarding]);

  const fileRefs = useRef([]); // camera fallback / upload-only input
  const uploadRefs = useRef([]); // plain upload input for camera documents

  // ── Upload a single file immediately after selection ──────────────────────
  const handleFileChange = async (index, file) => {
    if (!file) return;
    const { documentType } = documents[index];

    // show preview straight away
    setPreviews((p) => ({ ...p, [documentType]: URL.createObjectURL(file) }));

    // reset previous error
    setUploadErrors((p) => ({ ...p, [documentType]: null }));
    setUploadStatus((p) => ({ ...p, [documentType]: UPLOADING }));

    try {
      const formData = new FormData();
      formData.append("file", await compressImage(file)); // big phone photos time out otherwise

      const res = await api.post(
        `/provider/onboarding/upload/${documentType}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 },
      );

      setUploadStatus((p) => ({ ...p, [documentType]: SUCCESS }));
      // so the new profile photo shows in the dashboard top bar / profile page right away
      queryClient.invalidateQueries({ queryKey: ["onboardingStatus"] });
      queryClient.invalidateQueries({ queryKey: ["providerProfile"] });
    } catch (err) {
      const raw = err?.response?.data;
      console.log(err.response);
      const msg =
        raw?.message ||
        raw?.error ||
        raw?.errors?.[0]?.message ||
        raw?.errors?.[0] ||
        (typeof raw === "string" ? raw : null) ||
        JSON.stringify(raw) ||
        "Upload failed. Check console (F12) for full error.";

      setUploadErrors((p) => ({
        ...p,
        [documentType]: `[${err?.response?.status}] ${msg}`,
      }));
      setUploadStatus((p) => ({ ...p, [documentType]: ERROR }));
    }
  };

  // open the in-page camera; browsers without camera access fall back to the file input
  const openCapture = (index) => {
    if (documents[index].isCamera && navigator.mediaDevices?.getUserMedia) {
      setCameraIndex(index);
    } else {
      fileRefs.current[index]?.click();
    }
  };

  // ── Next: make sure all required docs are uploaded ────────────────────────
  const handleNext = (e) => {
    e.preventDefault();

    const missing = documents
      .filter((d) => d.required && uploadStatus[d.documentType] !== SUCCESS)
      .map((d) => d.title);

    if (missing.length) {
      alert(
        `Please upload the following required documents:\n• ${missing.join("\n• ")}`,
      );
      return;
    }

    navigate(`/booking/${currentStep + 1}`);
  };

  const handleBack = () => navigate(`/booking/${currentStep - 1}`);

  const StatusBadge = ({ docType }) => {
    const status = uploadStatus[docType];
    if (status === UPLOADING)
      return (
        <span className="flex items-center gap-1 text-xs text-blue-600 font-medium">
          <span className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          Uploading…
        </span>
      );
    if (status === SUCCESS)
      return (
        <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
          <HiCheckCircle size={14} /> Uploaded
        </span>
      );
    if (status === ERROR)
      return (
        <span className="flex items-center gap-1 text-xs text-red-500 font-medium">
          <HiX size={14} /> Failed — tap to retry
        </span>
      );
    return null;
  };

  return (
    <div className="max-w-2xl p-6 mx-auto space-y-6 bg-white shadow-md rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="font-semibold text-gray-700">
          Step {currentStep}: Document Verification
        </p>
        <p className="text-gray-500">
          {currentStep}/{totalSteps}
        </p>
      </div>

      {/* Progress */}
      <div className="w-full h-2 bg-gray-200 rounded-full">
        <div
          className="bg-[#1D52AF] h-2 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold">Verify Your Identity</h2>
        <p className="text-sm text-gray-600">
          Upload your documents to get verified on the platform.
        </p>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {documents.map((item, index) => {
          const status = uploadStatus[item.documentType] || IDLE;
          const errMsg = uploadErrors[item.documentType];
          const preview = previews[item.documentType];

          return (
            <div
              key={item.documentType}
              className={`flex flex-col gap-4 p-4 transition border rounded-lg sm:flex-row sm:items-center sm:justify-between hover:shadow-sm ${
                status === SUCCESS
                  ? "border-emerald-200 bg-emerald-50/30"
                  : status === ERROR
                    ? "border-red-200 bg-red-50/30"
                    : "border-gray-100"
              }`}
            >
              {/* LEFT */}
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="text-[#1D52AF] text-xl mt-1">{item.icon}</div>

                {/* Text */}
                <div className="space-y-1">
                  <p className="font-semibold text-gray-800">
                    {item.title}
                    {!item.required && (
                      <span className="ml-1.5 text-[10px] font-normal text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                        Optional
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">{item.desc}</p>

                  {/* Status badge */}
                  <StatusBadge docType={item.documentType} />

                  {/* Error message */}
                  {errMsg && <p className="text-xs text-red-500">{errMsg}</p>}

                  {/* Upload button */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => openCapture(index)}
                      disabled={status === UPLOADING}
                      className="flex items-center gap-2 text-[#1D52AF] bg-[#E2E8F0] py-2 px-3 rounded-md text-sm font-medium hover:bg-[#d1d9e6] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {item.isCamera ? (
                        <HiOutlineCamera />
                      ) : (
                        <HiOutlineUpload />
                      )}
                      {preview
                        ? item.isCamera
                          ? "Retake"
                          : "Change"
                        : item.buttonText}
                    </button>

                    {/* camera documents can also be uploaded from the device */}
                    {item.isCamera && (
                      <button
                        type="button"
                        onClick={() => uploadRefs.current[index]?.click()}
                        disabled={status === UPLOADING}
                        className="flex items-center gap-2 text-gray-700 bg-white border border-gray-300 py-2 px-3 rounded-md text-sm font-medium hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <HiOutlineUpload />
                        Upload
                      </button>
                    )}
                  </div>

                  {/* Hidden file input */}
                  <input
                    type="file"
                    accept={
                      item.isCamera ? "image/*" : "image/*,application/pdf"
                    }
                    capture={item.isCamera ? item.facing : undefined}
                    ref={(el) => (fileRefs.current[index] = el)}
                    className="hidden"
                    onChange={(e) => handleFileChange(index, e.target.files[0])}
                  />

                  {/* Hidden upload input (no camera) for camera documents */}
                  {item.isCamera && (
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      ref={(el) => (uploadRefs.current[index] = el)}
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(index, e.target.files[0])
                      }
                    />
                  )}
                </div>
              </div>

              {/* RIGHT — preview */}
              <div className="flex items-center justify-center w-full sm:w-28 h-28 p-2 overflow-hidden rounded-md bg-blue-50 shrink-0 relative">
                <img
                  src={preview || Background}
                  alt="preview"
                  className="object-contain w-full h-full"
                />
                {status === SUCCESS && (
                  <div className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5">
                    <HiCheckCircle size={14} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={handleBack}
          className="text-sm text-gray-600 hover:text-black"
        >
          Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={submitting}
          className="flex items-center gap-2 bg-[#1D52AF] text-white px-5 py-2 rounded-md hover:bg-blue-800 transition text-sm disabled:opacity-60"
        >
          Next <HiArrowRight />
        </button>
      </div>

      {/* Security note */}
      <div className="flex items-start gap-2 mt-4 text-gray-700 bg-[#E2E8F0] p-3 rounded-md">
        <HiLockClosed className="text-[#1D52AF] mt-1 shrink-0" size={20} />
        <p className="text-sm">
          Your documents are processed securely and used only for verification
          purposes. MokaNik uses bank-level encryption to protect your data.
          Verification usually takes 24–48 hours.
        </p>
      </div>

      {/* Camera */}
      {cameraIndex !== null && (
        <CameraModal
          title={documents[cameraIndex].title}
          facing={documents[cameraIndex].facing}
          documentType={documents[cameraIndex].documentType}
          onClose={() => setCameraIndex(null)}
          onCapture={(file) => {
            const i = cameraIndex;
            setCameraIndex(null);
            handleFileChange(i, file);
          }}
          onFallback={() => {
            const i = cameraIndex;
            setCameraIndex(null);
            fileRefs.current[i]?.click();
          }}
        />
      )}
    </div>
  );
};

export default BookingC;
