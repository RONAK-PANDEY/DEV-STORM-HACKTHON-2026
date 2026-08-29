(function () {
  'use strict';

  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');

  const aadhaarInput = document.getElementById('aadhaar');
  const aadhaarError = document.getElementById('aadhaar-error');
  const sendOtpBtn = document.getElementById('sendOtpBtn');

  const otpInput = document.getElementById('otp');
  const otpError = document.getElementById('otp-error');
  const verifyBtn = document.getElementById('verifyBtn');
  const statusMsg = document.getElementById('statusMsg');
  const maskedNumber = document.getElementById('maskedNumber');
  const backLink = document.getElementById('backLink');

  // Digits only validation
  aadhaarInput.addEventListener('input', function () {
    aadhaarInput.value = aadhaarInput.value.replace(/\D/g, '').slice(0, 12);
    clearError(aadhaarError);
  });

  otpInput.addEventListener('input', function () {
    otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6);
    clearError(otpError);
  });

  function showError(el, message) {
    el.textContent = message;
    el.style.display = 'block';
  }

  function clearError(el) {
    el.textContent = '';
    el.style.display = 'none';
  }

  function maskAadhaar(value) {
    const last4 = value.slice(-4);
    return 'Sending OTP to mobile linked with Aadhaar XXXX XXXX ' + last4;
  }

  // Step 1: Send OTP
  sendOtpBtn.addEventListener('click', function () {
    const value = aadhaarInput.value.trim();

    if (value.length !== 12 || !/^\d{12}$/.test(value)) {
      showError(aadhaarError, 'Aadhaar number must be exactly 12 digits.');
      return;
    }

    clearError(aadhaarError);

    // Save Aadhaar to localStorage for last4 display in report
    localStorage.setItem('aadhaar', value);

    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = 'Sending OTP...';

    setTimeout(function () {
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = 'Send OTP';

      maskedNumber.textContent = maskAadhaar(value);
      otpInput.value = '';
      clearError(otpError);
      statusMsg.textContent = '';
      statusMsg.className = 'status-msg';

      step1.classList.remove('active');
      step2.classList.add('active');
      otpInput.focus();
    }, 800);
  });

  // Step 2: Verify OTP
  verifyBtn.addEventListener('click', function () {
    const value = otpInput.value.trim();

    if (value.length !== 6 || !/^\d{6}$/.test(value)) {
      showError(otpError, 'Enter any 6-digit OTP (demo mode).');
      return;
    }

    clearError(otpError);

    verifyBtn.disabled = true;
    statusMsg.className = 'status-msg sending';
    statusMsg.innerHTML = '<span class="spinner"></span> Verifying OTP...';

    setTimeout(function () {
      statusMsg.className = 'status-msg success';
      statusMsg.textContent = '✓ Identity Verified! Redirecting to report form...';

      setTimeout(function () {
        window.location.href = 'report.html';
      }, 700);
    }, 1500);
  });

  // Back Link
  backLink.addEventListener('click', function () {
    step2.classList.remove('active');
    step1.classList.add('active');
    verifyBtn.disabled = false;
    statusMsg.textContent = '';
    statusMsg.className = 'status-msg';
    clearError(otpError);
  });
})();
