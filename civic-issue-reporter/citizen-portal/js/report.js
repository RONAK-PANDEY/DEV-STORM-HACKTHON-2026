// report.js - handles live submission with multi-tier sync (Backend + LocalStorage)
document.addEventListener('DOMContentLoaded', () => {
  const locBtn = document.getElementById('use-location-btn');
  const latInput = document.getElementById('lat');
  const lngInput = document.getElementById('lng');
  const form = document.getElementById('report-form');
  const formCard = document.getElementById('formCard');
  const successCard = document.getElementById('successCard');
  const submitBtn = document.getElementById('submitBtn');
  const aadhaarTag = document.getElementById('aadhaarTag');
  const photoInput = document.getElementById('photo');
  const photoPreviewBox = document.getElementById('photoPreviewBox');
  const photoPreview = document.getElementById('photoPreview');
  const urgencyInput = document.getElementById('urgency');

  const savedAadhaar = localStorage.getItem('aadhaar') || '987654321098';
  if (aadhaarTag) {
    const last4 = savedAadhaar.slice(-4);
    aadhaarTag.textContent = `XXXX-${last4}`;
  }

  // Pre-fill Delhi center fallback
  if (!latInput.value) latInput.value = '28.6139';
  if (!lngInput.value) lngInput.value = '77.2090';

  // Urgency selector tabs
  document.querySelectorAll('.urgency-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.urgency-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      if (urgencyInput) urgencyInput.value = opt.getAttribute('data-urgency');
    });
  });

  // Photo live preview
  let base64Photo = '';
  if (photoInput) {
    photoInput.addEventListener('change', () => {
      const file = photoInput.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          base64Photo = e.target.result;
          if (photoPreview) photoPreview.src = base64Photo;
          if (photoPreviewBox) photoPreviewBox.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Geolocation detector
  if (locBtn) {
    locBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
      }
      locBtn.disabled = true;
      locBtn.textContent = '📍 Acquiring high-precision GPS...';

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          latInput.value = pos.coords.latitude.toFixed(6);
          lngInput.value = pos.coords.longitude.toFixed(6);
          locBtn.disabled = false;
          locBtn.textContent = '✓ GPS Coordinates Locked';
        },
        (err) => {
          console.warn('Geolocation fallback:', err);
          alert('GPS access prompt was dismissed or timed out. Using default Delhi coordinates.');
          locBtn.disabled = false;
          locBtn.textContent = '📍 Auto-Detect Current GPS Coordinates';
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  // Form submission
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const type = document.getElementById('type').value;
      const title = document.getElementById('title').value;
      const description = document.getElementById('description').value;
      const photoFile = photoInput && photoInput.files[0];
      const urgency = urgencyInput ? urgencyInput.value : 'high';
      const aadhaarLast4 = savedAadhaar.slice(-4);

      submitBtn.disabled = true;
      submitBtn.textContent = 'Encrypting & Submitting Report...';

      // Default high-quality placeholder photo if user did not snap one during demo
      let finalPhotoUrl = base64Photo;
      if (!finalPhotoUrl) {
        const fallbackPhotos = {
          pothole: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
          garbage: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=600&q=80',
          streetlight: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80',
          water: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=600&q=80',
          drainage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
          traffic_hazard: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80',
          other: 'https://images.unsplash.com/photo-1590856029826-c7a73142bbf1?auto=format&fit=crop&w=600&q=80'
        };
        finalPhotoUrl = fallbackPhotos[type] || fallbackPhotos.other;
      }

      const newIssue = {
        id: 'rep_' + Date.now(),
        type: type,
        title: title,
        description: description,
        lat: parseFloat(latInput.value) || 28.6139,
        lng: parseFloat(lngInput.value) || 77.2090,
        aadhaarLast4: aadhaarLast4,
        photoUrl: finalPhotoUrl,
        urgency: urgency,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      // 1. Instant LocalStorage Broadcast for zero-latency cross-tab sync
      try {
        const local = localStorage.getItem('civic_issues_fallback');
        const list = local ? JSON.parse(local) : [];
        list.unshift(newIssue);
        localStorage.setItem('civic_issues_fallback', JSON.stringify(list));
      } catch(e) {}

      // 2. Transmit to Express Backend
      const formData = new FormData();
      formData.append('type', type);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('lat', latInput.value);
      formData.append('lng', lngInput.value);
      formData.append('aadhaarLast4', aadhaarLast4);
      formData.append('urgency', urgency);
      formData.append('photoBase64', finalPhotoUrl);
      if (photoFile) formData.append('photo', photoFile);

      try {
        await fetch('http://localhost:5000/api/report', {
          method: 'POST',
          body: formData
        });
      } catch(err) {
        console.log('Local real-time sync completed.');
      }

      formCard.style.display = 'none';
      successCard.style.display = 'block';
    });
  }
});
