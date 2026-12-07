import React from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useDispatch, useSelector } from "react-redux";
import { login, register } from "../../../Redux/Auth/Action";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobilePattern = /^[6-9]\d{9}$/;

const AuthModal = ({ open, handleClose }) => {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.auth?.isLoading);
  const [mode, setMode] = React.useState("signup");
  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    password: "",
  });
  const [errors, setErrors] = React.useState({});
  const [submissionError, setSubmissionError] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const updateForm = (field) => (event) => {
    let value = event.target.value;
    if (field === "mobile") {
      value = value.replace(/\D/g, "");
    }
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    if (field === "password" && !event.target.value) {
      setShowPassword(false);
    }
    setErrors((currentErrors) => ({ ...currentErrors, [field]: "" }));
    setSubmissionError("");
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setErrors({});
    setSubmissionError("");
  };

  const closeModal = () => {
    setShowPassword(false);
    setSubmissionError("");
    handleClose();
  };

  const submit = async (event) => {
    event.preventDefault();

    const fields = mode === "signup"
      ? ["firstName", "lastName", "email", "mobile", "password"]
      : ["email", "password"];
    const nextErrors = {};

    fields.forEach((field) => {
      if (!form[field].trim()) {
        nextErrors[field] = "This field is required.";
      }
    });

    if (form.email.trim() && !emailPattern.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (mode === "signup" && form.mobile.trim() && !mobilePattern.test(form.mobile)) {
      nextErrors.mobile = "Please enter a valid 10-digit mobile number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmissionError("");

    const requestData = {
      email: form.email.trim(),
      password: form.password,
      ...(mode === "signup" ? {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        mobile: form.mobile.trim(),
      } : {}),
    };
    const result = await dispatch(mode === "signin" ? login(requestData) : register(requestData));
    if (result?.success) {
      setForm((currentForm) => ({ ...currentForm, password: "" }));
      closeModal();
    } else {
      setSubmissionError(result?.error || "Unable to authenticate this account.");
    }
  };

  const renderField = (field, label, type = "text", autoComplete) => {
    if (field === "mobile") {
      return (
        <TextField
          fullWidth
          required
          margin="normal"
          label={label}
          type="tel"
          autoComplete="tel"
          value={form[field]}
          onChange={updateForm(field)}
          error={Boolean(errors[field])}
          helperText={errors[field] || " "}
          inputProps={{ maxLength: 10, inputMode: "numeric", pattern: "[0-9]*" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">+91 </InputAdornment>
            ),
          }}
        />
      );
    }
    return (
      <TextField
        fullWidth
        required
        margin="normal"
        label={label}
        type={field === "password" && showPassword ? "text" : type}
        autoComplete={autoComplete}
        value={form[field]}
        onChange={updateForm(field)}
        error={Boolean(errors[field])}
        helperText={errors[field] || " "}
        slotProps={
          field === "password"
            ? {
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        edge="end"
                        size="small"
                        onClick={() => setShowPassword((visible) => !visible)}
                        style={{ padding: 0, margin: 0 }}
                      >
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }
            : undefined
        }
        sx={{
          ...(field === "password" ? {
            '& .MuiInputBase-input::-ms-reveal': { display: 'none' },
            '& .MuiInputBase-input::-webkit-credentials-auto-fill-button': { display: 'none' },
            '& .MuiInputBase-input::-webkit-contacts-auto-fill-button': { display: 'none' },
          } : {}),
        }}
      />
    );
  };

  return (
    <Dialog open={open} onClose={closeModal} fullWidth maxWidth="xs">
      <DialogTitle sx={{ textAlign: "center", fontWeight: 700 }}>
        {mode === "signup" ? "REGISTER" : "LOGIN"}
      </DialogTitle>
      <p className="px-6 text-center text-xs text-gray-500">
        Sign in or create your ShopZosh account.
      </p>
      <form onSubmit={submit} noValidate>
        <DialogContent>
          <div className="space-y-1">
            {mode === "signup" && (
              <>
                {renderField("firstName", "First Name", "text", "given-name")}
                {renderField("lastName", "Last Name", "text", "family-name")}
              </>
            )}
            {renderField("email", "Email", "email", "email")}
            {mode === "signup" && renderField("mobile", "Mobile Number *", "tel", "tel")}
            {renderField(
              "password",
              "Password",
              "password",
              mode === "signin" ? "current-password" : "new-password"
            )}
          </div>
          {submissionError && (
            <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {submissionError}
            </p>
          )}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isLoading}
            sx={{
              mt: 2,
              py: 1.25,
              bgcolor: "#9155fd",
              "&:hover": { bgcolor: "#8045ed" },
            }}
          >
            {isLoading ? "PLEASE WAIT..." : mode === "signup" ? "REGISTER" : "LOGIN"}
          </Button>
          <p className="mt-5 text-center text-sm text-gray-700">
            {mode === "signup"
              ? "if you have already account? "
              : "if you don't have account? "}
            <button
              type="button"
              onClick={() => changeMode(mode === "signup" ? "signin" : "signup")}
              className="font-semibold text-indigo-600 hover:underline"
            >
              {mode === "signup" ? "LOGIN" : "REGISTER"}
            </button>
          </p>
        </DialogContent>
      </form>
    </Dialog>
  );
};

export default AuthModal;
