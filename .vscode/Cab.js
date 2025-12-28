let map, cabMarker, routeControl;
let cabs = [
    { id: 1, name: 'Swift Dzire', image: 'https://media.zigcdn.com/media/model/2024/Jun/maruti-swift-dzire-tour_600x400.jpg', price: 10 },
    { id: 2, name: 'Innova Crysta', image: 'https://i.pinimg.com/736x/d0/9d/04/d09d04451a96408e58b72bb111ff4c26.jpg', price: 15 },
    { id: 3, name: 'Mini Van', image: 'https://www.financialexpress.com/wp-content/uploads/2022/11/Force-Urbania-Van.jpg', price: 20 }
];

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Function to fetch place suggestions
async function fetchPlaceSuggestions(query, suggestionsContainer) {
    if (!query || query.length < 3) {
        suggestionsContainer.style.display = 'none';
        return;
    }

    try {
        // Add country code (in) for India and viewbox for Indian region
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&viewbox=68.1766451,35.513327,97.395561,6.4626999&bounded=1&limit=5`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            suggestionsContainer.innerHTML = '';
            data.forEach(place => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                
                // Format the display name to show state and city more prominently
                const displayParts = place.display_name.split(',');
                const mainLocation = displayParts[0];
                const state = displayParts[displayParts.length - 2]?.trim() || '';
                const country = displayParts[displayParts.length - 1]?.trim() || '';
                
                div.innerHTML = `
                    <div class="main-text">${mainLocation}</div>
                    <div class="secondary-text">${state}, ${country}</div>
                `;
                
                div.addEventListener('click', () => {
                    const input = suggestionsContainer.previousElementSibling;
                    input.value = place.display_name;
                    suggestionsContainer.style.display = 'none';
                    
                    // If this is a pickup or dropoff location, update the map
                    if (input.id === 'pickup' || input.id === 'dropoff') {
                        const coords = [parseFloat(place.lat), parseFloat(place.lon)];
                        if (input.id === 'pickup') {
                            if (window.dropoffCoords) {
                                showRoute(coords, window.dropoffCoords);
                            } else {
                                window.pickupCoords = coords;
                            }
                        } else {
                            if (window.pickupCoords) {
                                showRoute(window.pickupCoords, coords);
                            } else {
                                window.dropoffCoords = coords;
                            }
                        }
                    }
                });
                suggestionsContainer.appendChild(div);
            });
            suggestionsContainer.style.display = 'block';
        } else {
            suggestionsContainer.style.display = 'none';
        }
    } catch (error) {
        console.error('Error fetching place suggestions:', error);
        suggestionsContainer.style.display = 'none';
    }
}

// Initialize place suggestions
function initializePlaceSuggestions() {
    const pickupInput = document.getElementById('pickup');
    const dropoffInput = document.getElementById('dropoff');
    const pickupSuggestions = document.getElementById('pickup-suggestions');
    const dropoffSuggestions = document.getElementById('dropoff-suggestions');

    // Debounced versions of the fetch function
    const debouncedPickupFetch = debounce((query) => fetchPlaceSuggestions(query, pickupSuggestions), 300);
    const debouncedDropoffFetch = debounce((query) => fetchPlaceSuggestions(query, dropoffSuggestions), 300);

    // Add event listeners for input changes
    pickupInput.addEventListener('input', (e) => debouncedPickupFetch(e.target.value));
    dropoffInput.addEventListener('input', (e) => debouncedDropoffFetch(e.target.value));

    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.location-input-container')) {
            pickupSuggestions.style.display = 'none';
            dropoffSuggestions.style.display = 'none';
        }
    });
}

// AI Chatbot System
class AIChatbot {
    constructor() {
        this.context = {
            currentBooking: null,
            userPreferences: {},
            conversationHistory: [],
            lastQuery: null
        };
    }

    // Update context with current booking details
    updateBookingContext() {
        const name = $('#name').val().trim();
        const mobile = $('#mobile').val().trim();
        const pickup = $('#pickup').val().trim();
        const dropoff = $('#dropoff').val().trim();
        const tripType = $('#trip-type').val();
        const paymentMethod = $('#payment-method').val();

        this.context.currentBooking = {
            name,
            mobile,
            pickup,
            dropoff,
            tripType,
            paymentMethod,
            timestamp: new Date().toISOString()
        };
    }

    // Generate response based on context and query
    generateResponse(query) {
        this.context.lastQuery = query;
        this.context.conversationHistory.push({ role: 'user', content: query });

        // Analyze query intent
        const intent = this.analyzeIntent(query);
        
        // Generate contextual response
        let response = this.generateContextualResponse(intent, query);
        
        // Add response to conversation history
        this.context.conversationHistory.push({ role: 'assistant', content: response });
        
        return response;
    }

    // Analyze query intent
    analyzeIntent(query) {
        query = query.toLowerCase();
        
        // Define intent patterns
        const intents = {
            greeting: /^(hi|hello|hey|greetings)/i,
            booking: /(book|booking|reserve|cab|ride)/i,
            fare: /(fare|price|cost|rate|how much)/i,
            payment: /(payment|pay|cash|card|upi|money)/i,
            location: /(where|location|pickup|drop|destination|address)/i,
            help: /(help|support|assist|problem|issue)/i,
            cancel: /(cancel|cancellation|refund)/i
        };

        // Find matching intent
        for (const [intent, pattern] of Object.entries(intents)) {
            if (pattern.test(query)) {
                return intent;
            }
        }

        return 'unknown';
    }

    // Generate contextual response
    generateContextualResponse(intent, query) {
        // Update booking context
        this.updateBookingContext();

        // Get available cabs and their details
        const availableCabs = cabs.map(cab => ({
            name: cab.name,
            price: cab.price
        }));

        // Generate response based on intent and context
        switch (intent) {
            case 'greeting':
                return this.generateGreetingResponse();
            
            case 'booking':
                return this.generateBookingResponse(query);
            
            case 'fare':
                return this.generateFareResponse(query, availableCabs);
            
            case 'payment':
                return this.generatePaymentResponse();
            
            case 'location':
                return this.generateLocationResponse();
            
            case 'help':
                return this.generateHelpResponse(query);
            
            case 'cancel':
                return this.generateCancellationResponse();
            
            default:
                return this.generateDefaultResponse(query);
        }
    }

    // Response generators for each intent
    generateGreetingResponse() {
        const time = new Date().getHours();
        let greeting = "Hello";
        
        if (time < 12) greeting = "Good morning";
        else if (time < 17) greeting = "Good afternoon";
        else greeting = "Good evening";

        return `${greeting}! I'm your Porter AI assistant. How can I help you with your cab booking today?`;
    }

    generateBookingResponse(query) {
        const booking = this.context.currentBooking;
        
        if (booking.pickup && booking.dropoff) {
            return `I see you're planning a trip from ${booking.pickup} to ${booking.dropoff}. Would you like me to help you find the best cab option for your journey?`;
        }
        
        return "I can help you book a cab. Please enter your pickup and drop-off locations in the form above, and I'll assist you with the booking process.";
    }

    generateFareResponse(query, availableCabs) {
        const booking = this.context.currentBooking;
        let response = "Our cab fares are as follows:\n";
        
        availableCabs.forEach(cab => {
            response += `- ${cab.name}: ₹${cab.price}/km\n`;
        });

        if (booking.pickup && booking.dropoff) {
            response += "\nEnter your locations in the form above to get an exact fare estimate for your journey.";
        }

        return response;
    }

    generatePaymentResponse() {
        const booking = this.context.currentBooking;
        let response = "We offer multiple payment options:\n";
        response += "- Cash\n- Credit/Debit Card\n- UPI\n\n";
        
        if (booking.paymentMethod) {
            response += `I see you've selected ${booking.paymentMethod} as your payment method.`;
        }

        return response;
    }

    generateLocationResponse() {
        const booking = this.context.currentBooking;
        
        if (booking.pickup && booking.dropoff) {
            return `I can see you're planning to travel from ${booking.pickup} to ${booking.dropoff}. The route will be displayed on the map once you confirm your booking.`;
        }
        
        return "Please enter your pickup and drop-off locations in the form above. I'll help you verify the addresses and show you the route on the map.";
    }

    generateHelpResponse(query) {
        return "I'm here to help! I can assist you with:\n" +
               "- Booking a cab\n" +
               "- Checking fares\n" +
               "- Payment options\n" +
               "- Route information\n" +
               "What specific help do you need?";
    }

    generateCancellationResponse() {
        return "To cancel your booking, please contact our support team. Cancellation charges may apply depending on the timing of your cancellation.";
    }

    generateDefaultResponse(query) {
        return "I'm not sure I understand. Could you please rephrase your question? I can help you with booking a cab, checking fares, or any other cab-related queries.";
    }
}

// Initialize AI Chatbot
const aiChatbot = new AIChatbot();

// Function to add message to chat
function addMessage(message, isUser = false) {
    const chatMessages = document.querySelector('.chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    messageDiv.textContent = message;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Function to show typing indicator
function showTypingIndicator() {
    const chatMessages = document.querySelector('.chat-messages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message typing';
    typingDiv.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return typingDiv;
}

// Function to handle chat form submission
function handleChatSubmit(event) {
    event.preventDefault();
    const chatInput = document.getElementById('chat-input');
    const message = chatInput.value.trim();
    
    if (message) {
        // Add user message
        addMessage(message, true);
        chatInput.value = '';
        
        // Show typing indicator
        const typingIndicator = showTypingIndicator();
        
        // Generate AI response
        setTimeout(() => {
            // Remove typing indicator
            typingIndicator.remove();
            
            // Get AI response
            const response = aiChatbot.generateResponse(message);
            addMessage(response);
        }, 1000);
    }
}

// Initialize chat functionality
function initializeChat() {
    const chatForm = document.getElementById('chat-form');
    const chatHeader = document.querySelector('.chat-header');
    const chatBody = document.querySelector('.chat-body');
    
    // Toggle chat visibility
    chatHeader.addEventListener('click', () => {
        chatBody.style.display = chatBody.style.display === 'none' ? 'flex' : 'none';
    });
    
    // Handle chat form submission
    chatForm.addEventListener('submit', handleChatSubmit);
    
    // Add initial bot message
    setTimeout(() => {
        addMessage(aiChatbot.generateGreetingResponse());
    }, 500);
}

$(document).ready(function () {
    // Initialize place suggestions
    initializePlaceSuggestions();
    
    // Initialize chat
    initializeChat();
    
    $('.cab-list').empty();

    // Populate cab options
    cabs.forEach(cab => {
        $('.cab-list').append(`
            <div class="cab-card">
                <img src="${cab.image}" alt="${cab.name}" class="cab-image">
                <h3>${cab.name}</h3>
                <p>₹${cab.price}/km</p>
                <button class="book-now" data-id="${cab.id}">Book Now</button>
            </div>
        `);
    });

    // Handle booking
    $(document).on('click', '.book-now', function () {
        const cabId = $(this).data('id');
        const selectedCab = cabs.find(c => c.id === cabId);

        const name = $('#name').val().trim();
        const mobile = $('#mobile').val().trim();
        const pickup = $('#pickup').val().trim();
        const dropoff = $('#dropoff').val().trim();
        const tripType = $('#trip-type').val();
        const paymentMethod = $('#payment-method').val();

        if (!name || !mobile || !pickup || !dropoff) {
            alert('⚠ Please fill in all fields!');
            return;
        }

        // Fetch coordinates for pickup & dropoff locations
        getCoordinates(pickup, dropoff)
            .then(({ pickupCoords, dropoffCoords }) => {
                if (!pickupCoords || !dropoffCoords) {
                    alert("❌ Invalid locations! Please check addresses.");
                    return;
                }

                // Initialize with a temporary distance (will be updated when route is found)
                const tempDistance = "Calculating...";
                const tempFare = "Calculating...";

                // Update UI with booking details
                $('#cab-name').text(selectedCab.name);
                $('#cab-image').attr('src', selectedCab.image);
                $('#trip-type-text').text(tripType);
                $('#payment-mode-text').text(paymentMethod);
                $('#distance').text(tempDistance);
                $('#price-per-km').text(selectedCab.price);
                $('#total-fare').text(tempFare);

                // Save to localStorage with temporary values
                const bookingData = {
                    name, 
                    mobile, 
                    pickup, 
                    dropoff, 
                    tripType, 
                    paymentMethod, 
                    cabName: selectedCab.name,
                    cabImage: selectedCab.image,
                    pricePerKm: selectedCab.price,
                    distance: tempDistance, 
                    totalFare: tempFare
                };
                console.log('Storing initial booking data:', bookingData);
                localStorage.setItem("bookingDetails", JSON.stringify(bookingData));
                console.log('Stored initial booking data in localStorage');

                $('.booking-confirmation').fadeIn();
                showRoute(pickupCoords, dropoffCoords);
            })
            .catch(error => {
                console.error("Error fetching coordinates:", error);
                alert("❌ Unable to fetch route. Please try again.");
            });
    });
});

// Initialize Leaflet Map
function initMap() {
    map = L.map('map').setView([18.5204, 73.8567], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
}

// Fetch coordinates for addresses using OpenStreetMap Nominatim API
async function getCoordinates(pickup, dropoff) {
    try {
        let pickupData = await $.getJSON(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(pickup)}`);
        let dropoffData = await $.getJSON(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(dropoff)}`);

        let pickupCoords = pickupData.length > 0 ? [parseFloat(pickupData[0].lat), parseFloat(pickupData[0].lon)] : null;
        let dropoffCoords = dropoffData.length > 0 ? [parseFloat(dropoffData[0].lat), parseFloat(dropoffData[0].lon)] : null;

        return { pickupCoords, dropoffCoords };
    } catch (error) {
        console.error("Error fetching coordinates:", error);
        return { pickupCoords: null, dropoffCoords: null };
    }
}

// Show route between pickup and drop-off
function showRoute(pickupCoords, dropoffCoords) {
    // Clear existing route on main map
    if (routeControl) {
        map.removeControl(routeControl);
    }
    if (cabMarker) {
        map.removeLayer(cabMarker);
    }

    // Add route to main map
    routeControl = L.Routing.control({
        waypoints: [
            L.latLng(pickupCoords[0], pickupCoords[1]),
            L.latLng(dropoffCoords[0], dropoffCoords[1])
        ],
        routeWhileDragging: true,
        lineOptions: {
            styles: [{ color: 'blue', opacity: 0.7, weight: 5 }]
        },
        show: false,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        showAlternatives: false
    }).addTo(map);

    // Get the actual route distance and time
    routeControl.on('routesfound', function(e) {
        const routes = e.routes;
        const summary = routes[0].summary;
        const distanceInKm = (summary.totalDistance / 1000).toFixed(1);
        const timeInMinutes = Math.round(summary.totalTime / 60);
        
        console.log('Route found with distance:', distanceInKm, 'km and time:', timeInMinutes, 'minutes');
        
        // Update the distance in the booking confirmation
        $('#distance').text(distanceInKm);
        
        // Recalculate the total fare based on the actual distance
        const selectedCab = cabs.find(c => c.id === parseInt($('.book-now').data('id')));
        const totalFare = selectedCab.price * distanceInKm;
        $('#total-fare').text(totalFare.toFixed(2));
        
        // Create a complete booking data object
        const bookingData = {
            name: $('#name').val().trim(),
            mobile: $('#mobile').val().trim(),
            pickup: $('#pickup').val().trim(),
            dropoff: $('#dropoff').val().trim(),
            tripType: $('#trip-type').val(),
            paymentMethod: $('#payment-method').val(),
            cabName: selectedCab.name,
            cabImage: selectedCab.image,
            pricePerKm: selectedCab.price,
            distance: distanceInKm,
            totalFare: totalFare.toFixed(2),
            timestamp: new Date().toISOString(),
            bookingId: generateBookingId()
        };
        
        console.log('Storing booking data:', bookingData);
        
        try {
            localStorage.setItem("bookingDetails", JSON.stringify(bookingData));
            console.log('Booking data stored successfully');
            
            // Verify the data was stored correctly
            const storedData = localStorage.getItem("bookingDetails");
            console.log('Verified stored data:', JSON.parse(storedData));
            
            // Update the invoice button with the booking ID and timestamp
            const invoiceBtn = $('.invoice-btn');
            invoiceBtn.attr('onclick', `window.location.href='invoice.html?bookingId=${bookingData.bookingId}&timestamp=${encodeURIComponent(bookingData.timestamp)}'`);
            
            console.log('Updated invoice button with parameters');

            updateBookingConfirmationFromStorage();
        } catch (error) {
            console.error('Error storing booking data:', error);
            alert('There was an error processing your booking. Please try again.');
        }
    });

    // Add cab marker at pickup on main map
    cabMarker = L.marker(pickupCoords, {
        icon: L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
            iconSize: [40, 40],
            iconAnchor: [20, 40],
        })
    }).addTo(map)
        .bindPopup("🚖 Your Cab is Here")
        .openPopup();
}

// Helper function to generate a unique booking ID
function generateBookingId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `BK${timestamp}${random}`;
}

window.onload = function() {
    initMap();
};

window.updateBookingConfirmationFromStorage = function() {
    const bookingData = JSON.parse(localStorage.getItem('bookingDetails')) || {};
    document.getElementById('customer-name').textContent = bookingData.name || '';
    document.getElementById('customer-mobile').textContent = bookingData.mobile || '';
    document.getElementById('pickup-location').textContent = bookingData.pickup || '';
    document.getElementById('dropoff-location').textContent = bookingData.dropoff || '';
    document.getElementById('trip-type-text').textContent = bookingData.tripType || '';
    document.getElementById('distance').textContent = bookingData.distance || '';
    document.getElementById('price-per-km').textContent = bookingData.pricePerKm || '';
    document.getElementById('total-fare').textContent = bookingData.totalFare || '';
    document.getElementById('payment-mode-text').textContent = bookingData.paymentMethod || '';
    document.getElementById('cab-name').textContent = bookingData.cabName || '';
    document.getElementById('cab-image').src = bookingData.cabImage || '';
};
