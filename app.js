
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = 'https://fwdlzijqvcalwmibkdsk.supabase.co'
const supabaseKey = 'sb_publishable_ATWyF8mF33kenQoVQvnejA_kQFfAveW'
let supabase;

try {
  supabase = createClient(supabaseUrl, supabaseKey)
} catch (e) {
  console.error("Supabase not configured correctly yet.");
}

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Sticky Header Scroll Effect
  // ==========================================
  const header = document.getElementById('main-header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Init on page load


  // ==========================================
  // 2. Mobile Menu Toggle
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNavMenu = document.getElementById('mobile-nav-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  const toggleMenu = () => {
    menuToggle.classList.toggle('open');
    mobileNavMenu.classList.toggle('open');
  };

  const closeMenu = () => {
    menuToggle.classList.remove('open');
    mobileNavMenu.classList.remove('open');
  };

  menuToggle.addEventListener('click', toggleMenu);
  
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });


  // ==========================================
  // 3. Dynamic Pricing Toggles (Sedan | Mid SUV | Lrg SUV)
  // ==========================================
  const tabButtons = document.querySelectorAll('.tab-btn');
  
  // Price Database
  const pricingData = {
    sedan: {
      essential: '319',
      premium: '449',
      elite: '749',
      maintenance: '399',
      exterior_detail: '249',
      interior_detail: '279',
      full_detail: '399'
    },
    midsuv: {
      essential: '369',
      premium: '549',
      elite: '849',
      maintenance: '499',
      exterior_detail: '299',
      interior_detail: '329',
      full_detail: '499'
    },
    lrgsuv: {
      essential: '419',
      premium: '649',
      elite: '949',
      maintenance: '599',
      exterior_detail: '349',
      interior_detail: '379',
      full_detail: '599'
    }
  };

  // Human-readable labels for WhatsApp CTA text
  const vehicleLabels = {
    sedan: 'Sedan',
    midsuv: 'Mid-Size SUV',
    lrgsuv: 'Large SUV'
  };

  let currentVehicleType = 'sedan';

  const updatePricing = (vehicleType) => {
    currentVehicleType = vehicleType;
    const selectedPrices = pricingData[vehicleType];
    const vehicleLabel = vehicleLabels[vehicleType];
    
    // 1. Update all price value text nodes (Desktop table & Mobile cards)
    const priceElements = document.querySelectorAll('.price-val');
    priceElements.forEach(elem => {
      const plan = elem.getAttribute('data-plan');
      if (selectedPrices[plan]) {
        elem.textContent = selectedPrices[plan];
      }
    });
  };

  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const activeTab = e.currentTarget;
      const vehicleType = activeTab.getAttribute('data-vehicle');

      // Update active state for all tabs
      tabButtons.forEach(button => {
        if (button.getAttribute('data-vehicle') === vehicleType) {
          button.classList.add('active');
          button.setAttribute('aria-selected', 'true');
        } else {
          button.classList.remove('active');
          button.setAttribute('aria-selected', 'false');
        }
      });

      // Update prices and links
      updatePricing(vehicleType);
    });
  });

  // Initial pricing update on load (Sedan selected by default)
  updatePricing('sedan');


  // ==========================================
  // 4. Scroll Spy: Active Link Highlighting
  // ==========================================
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  const scrollSpy = () => {
    let currentId = 'home';
    
    // Find active section
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120; // accounting for sticky header height
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentId = section.getAttribute('id');
      }
    });

    // Highlight corresponding navigation links
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // init


  // ==========================================
  // 5. Checkout & Add-ons Modal Logic
  // ==========================================
  let currentPlanBasePrice = 0;
  let currentPlanName = '';
  let currentPlanId = '';
  let selectedAddons = [];

  const checkoutBtns = document.querySelectorAll('.checkout-btn');
  const modal = document.getElementById('checkout-modal');
  
  if (modal) {
    const closeBtn = document.getElementById('close-modal-btn');
    const addonsContainer = document.getElementById('modal-addons-container');
    const modalVehicleDisplay = document.getElementById('modal-vehicle-display');
    const modalPlanName = document.getElementById('modal-plan-name');
    const modalPlanPrice = document.getElementById('modal-plan-price');
    const modalBaseTotal = document.getElementById('modal-base-total');
    const modalAddonsTotal = document.getElementById('modal-addons-total');
    const modalVatTotal = document.getElementById('modal-vat-total');
    const modalGrandTotal = document.getElementById('modal-grand-total');
    const modalTotalsContainer = document.getElementById('modal-totals-container');
    
    // Wizard Steps
    let currentStep = 1;
    const step1 = document.getElementById('wizard-step-1');
    const step2 = document.getElementById('wizard-step-2');
    const step3 = document.getElementById('wizard-step-3');
    
    const backBtn = document.getElementById('wizard-back-btn');
    const nextBtn = document.getElementById('wizard-next-btn');
    const confirmBtn = document.getElementById('confirm-booking-btn');
    const confirmBtnDefaultHtml = confirmBtn ? confirmBtn.innerHTML : 'Pay Securely';

    const stepInd1 = document.getElementById('step-ind-1');
    const stepInd2 = document.getElementById('step-ind-2');
    const stepInd3 = document.getElementById('step-ind-3');
    const stepLines = document.querySelectorAll('.step-line');

    // Wizard Data
    let selectedDate = '';
    let selectedTime = '';
    
    // Set min date to today
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;

      // Listen for date changes to check availability
      dateInput.addEventListener('change', async (e) => {
        selectedDate = e.target.value;
        await checkAvailability(selectedDate);
      });
    }

    const checkAvailability = async (dateStr) => {
      if (!dateStr || !supabase) return;

      // Reset all buttons to enabled initially
      timeSlotBtns.forEach(btn => {
        btn.disabled = false;
        btn.classList.remove('active');
        // Clear selected time if it gets disabled
        selectedTime = '';
      });

      try {
        // Fetch bookings for the selected date that are not cancelled
        const { data: bookings, error } = await supabase
          .from('bookings')
          .select('selected_time')
          .eq('selected_date', dateStr)
          .neq('status', 'cancelled');

        if (error) {
          console.error("Error fetching availability:", error);
          return;
        }

        const bookedTimes = bookings.map(b => b.selected_time);

        // Disable buttons that match booked times
        timeSlotBtns.forEach(btn => {
          if (bookedTimes.includes(btn.getAttribute('data-time'))) {
            btn.disabled = true;
          }
        });

      } catch (err) {
        console.error("Failed to check availability", err);
      }
    };

    const timeSlotBtns = document.querySelectorAll('.time-slot-btn');
    timeSlotBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (e.target.disabled) return;
        timeSlotBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        selectedTime = e.target.getAttribute('data-time');
      });
    });

    const updateWizardUI = () => {
      // Hide all steps
      step1.style.display = 'none';
      step2.style.display = 'none';
      step3.style.display = 'none';
      
      // Update Indicators
      stepInd1.className = 'step-indicator' + (currentStep >= 1 ? ' active' : '') + (currentStep > 1 ? ' completed' : '');
      stepInd2.className = 'step-indicator' + (currentStep >= 2 ? ' active' : '') + (currentStep > 2 ? ' completed' : '');
      stepInd3.className = 'step-indicator' + (currentStep >= 3 ? ' active' : '');
      
      if (stepLines.length > 1) {
        stepLines[0].className = 'step-line' + (currentStep > 1 ? ' active' : '');
        stepLines[1].className = 'step-line' + (currentStep > 2 ? ' active' : '');
      }

      if (currentStep === 1) {
        step1.style.display = 'block';
        backBtn.style.display = 'none';
        nextBtn.style.display = 'block';
        nextBtn.textContent = 'Next: Choose Time & Date';
        confirmBtn.style.display = 'none';
        modalTotalsContainer.style.display = 'flex';
      } else if (currentStep === 2) {
        step2.style.display = 'block';
        backBtn.style.display = 'block';
        nextBtn.style.display = 'block';
        nextBtn.textContent = 'Next: Service Address';
        confirmBtn.style.display = 'none';
        modalTotalsContainer.style.display = 'none';
      } else if (currentStep === 3) {
        step3.style.display = 'block';
        backBtn.style.display = 'block';
        nextBtn.style.display = 'none';
        confirmBtn.style.display = 'flex';
        modalTotalsContainer.style.display = 'none';
      }
    };

    nextBtn.addEventListener('click', () => {
      if (currentStep === 1) {
        currentStep = 2;
        updateWizardUI();
      } else if (currentStep === 2) {
        selectedDate = dateInput.value;
        if (!selectedDate) {
          alert('Please select a date.');
          return;
        }
        if (!selectedTime) {
          alert('Please select a time slot.');
          return;
        }
        currentStep = 3;
        updateWizardUI();
      }
    });

    backBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
      }
    });

    // Parse add-ons from the DOM
    const availableAddons = [];
    document.querySelectorAll('.addon-item').forEach(item => {
      const nameElem = item.querySelector('.addon-name');
      const priceElem = item.querySelector('.addon-price');
      if (nameElem && priceElem) {
        const name = nameElem.textContent.trim();
        const price = parseInt(priceElem.textContent.replace(/[^0-9]/g, ''), 10);
        availableAddons.push({ name, price });
      }
    });

    const renderAddons = () => {
      addonsContainer.innerHTML = '';
      availableAddons.forEach((addon, index) => {
        const label = document.createElement('label');
        label.className = 'addon-checkbox-item';
        label.innerHTML = `
          <input type="checkbox" data-index="${index}" value="${addon.price}">
          <div class="addon-details">
            <span class="name">${addon.name}</span>
            <span class="price">AED ${addon.price}</span>
          </div>
        `;
        
        const checkbox = label.querySelector('input');
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) {
            selectedAddons.push(addon);
          } else {
            selectedAddons = selectedAddons.filter(a => a.name !== addon.name);
          }
          updateTotals();
        });
        
        addonsContainer.appendChild(label);
      });
    };

    const updateTotals = () => {
      const addonsSum = selectedAddons.reduce((sum, item) => sum + item.price, 0);
      const subtotal = currentPlanBasePrice + addonsSum;
      const vat = subtotal * 0.05;
      const grandSum = subtotal + vat;

      modalBaseTotal.textContent = `AED ${currentPlanBasePrice}`;
      modalAddonsTotal.textContent = `AED ${addonsSum}`;
      modalVatTotal.textContent = `AED ${vat.toFixed(2)}`;
      modalGrandTotal.textContent = `AED ${grandSum.toFixed(2)}`;
    };

    const openModal = (planId, planName) => {
      currentPlanId = planId;
      currentPlanName = planName;
      currentPlanBasePrice = parseInt(pricingData[currentVehicleType][planId], 10);
      
      // Reset State
      selectedAddons = [];
      currentStep = 1;
      selectedDate = '';
      selectedTime = '';
      if (confirmBtn) {
        confirmBtn.innerHTML = confirmBtnDefaultHtml;
        confirmBtn.disabled = false;
      }
      if (dateInput) dateInput.value = '';
      timeSlotBtns.forEach(b => b.classList.remove('active'));
      document.getElementById('booking-name').value = '';
      document.getElementById('booking-phone').value = '';
      document.getElementById('booking-emirate').value = '';
      document.getElementById('booking-address').value = '';
      
      modalVehicleDisplay.textContent = vehicleLabels[currentVehicleType];
      modalPlanName.textContent = planName;
      modalPlanPrice.textContent = `AED ${currentPlanBasePrice}`;
      
      renderAddons();
      updateTotals();
      updateWizardUI();
      
      modal.classList.add('active');
      // Mobile-safe body scroll lock: prevents page jump on iOS/Android
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
      modal.classList.remove('active');
      // Restore scroll position after unlocking body
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.overflow = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    };

    checkoutBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const planId = btn.getAttribute('data-plan-id');
        const planName = btn.getAttribute('data-plan-name');
        openModal(planId, planName);
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    confirmBtn.addEventListener('click', async () => {
      if (confirmBtn.disabled) return;

      const name = document.getElementById('booking-name').value.trim();
      const phone = document.getElementById('booking-phone').value.trim();
      const emirate = document.getElementById('booking-emirate').value;
      const address = document.getElementById('booking-address').value;
      
      if (!name || !phone || !emirate || !address.trim()) {
        alert('Please fill out your name, phone number, and detailed address.');
        return;
      }

      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Submitting Booking...';

      const addonsSum = selectedAddons.reduce((sum, item) => sum + item.price, 0);
      const subtotal = currentPlanBasePrice + addonsSum;
      const vat = subtotal * 0.05;
      const grandSum = Number((subtotal + vat).toFixed(2));
      const vehicleSize = vehicleLabels[currentVehicleType];
      const serviceName = currentPlanName;
      
      // 1. Save to Supabase (if configured)
      let bookingId = null;
      if (supabase) {
        try {
          const { data, error } = await supabase.from('bookings').insert([{
            plan_name: serviceName,
            vehicle_type: vehicleSize,
            addons: selectedAddons.map(a => a.name),
            grand_total: Math.round(grandSum),
            selected_date: selectedDate,
            selected_time: selectedTime,
            customer_name: name,
            phone_number: phone,
            emirate: emirate,
            address: address.trim(),
            status: 'pending',
            payment_status: 'unpaid'
          }]).select();
          
          if (error) throw error;
          bookingId = data[0].id;
          console.log("Booking saved to database!");

          // Fire GTM booking_submitted event only after booking is successfully submitted (once per booking)
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({
            event: 'booking_submitted',
            vehicle_size: vehicleSize,
            service: serviceName
          });
        } catch (e) {
          console.error("Error adding document: ", e);
          alert("Sistemde bir hata oluştu: Veritabanına bağlanılamadı (" + (e.message || "Bilinmeyen Hata") + "). Lütfen yöneticinizle iletişime geçin.");
          confirmBtn.innerHTML = confirmBtnDefaultHtml;
          confirmBtn.disabled = false;
          return; // Stop execution, do not redirect to Stripe
        }
      }

      // 2. Redirect to Stripe Checkout
      confirmBtn.textContent = 'Redirecting to Payment...';

      try {
        const isSubscription = ['essential', 'premium', 'elite'].includes(currentPlanId);
        
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan_name: serviceName,
            grand_total: grandSum,
            booking_id: bookingId || 'manual-booking',
            customer_name: name,
            vehicle_type: vehicleSize,
            is_subscription: isSubscription
          })
        });

        const result = await response.json();
        if (result.url) {
          window.location.href = result.url;
        } else {
          alert('Could not initiate payment. Please contact us via WhatsApp.');
          confirmBtn.innerHTML = confirmBtnDefaultHtml;
          confirmBtn.disabled = false;
          closeModal();
        }
      } catch (err) {
        console.error('Checkout error:', err);
        alert('Could not initiate payment. Please contact us via WhatsApp.');
        confirmBtn.innerHTML = confirmBtnDefaultHtml;
        confirmBtn.disabled = false;
        closeModal();
      }
    });
  }
});
