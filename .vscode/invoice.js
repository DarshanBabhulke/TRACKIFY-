document.addEventListener("DOMContentLoaded", function () {
    // Function to get URL parameters
    function getQueryParams() {
        const params = new URLSearchParams(window.location.search);
        const data = {};
        for(const [key, value] of params) {
            data[key] = decodeURIComponent(value);
        }
        return data;
    }

    // Function to get data from localStorage with fallback between different keys
    function getStoredBookingData() {
        try {
            // First try to get data from URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const bookingId = urlParams.get('bookingId');
            const timestamp = urlParams.get('timestamp');
            
            console.log('URL Parameters - bookingId:', bookingId, 'timestamp:', timestamp);
            
            // Try to get data from localStorage
            const storedData = localStorage.getItem("bookingDetails");
            console.log('Stored booking data from localStorage:', storedData);
            
            if (storedData) {
                const bookingData = JSON.parse(storedData);
                console.log('Parsed booking data:', bookingData);
                
                // Validate the booking data structure
                if (!bookingData || typeof bookingData !== 'object') {
                    throw new Error('Invalid booking data structure');
                }
                
                // Ensure all required fields are present
                const requiredFields = ['name', 'mobile', 'pickup', 'dropoff', 'tripType', 'paymentMethod', 'cab', 'distance', 'totalFare'];
                const missingFields = requiredFields.filter(field => !bookingData[field]);
                
                if (missingFields.length > 0) {
                    console.warn('Missing required fields in booking data:', missingFields);
                    // Try to fill in missing fields with default values if possible
                    if (!bookingData.name) bookingData.name = 'Guest';
                    if (!bookingData.mobile) bookingData.mobile = 'N/A';
                    if (!bookingData.pickup) bookingData.pickup = 'N/A';
                    if (!bookingData.dropoff) bookingData.dropoff = 'N/A';
                    if (!bookingData.tripType) bookingData.tripType = 'One Way';
                    if (!bookingData.paymentMethod) bookingData.paymentMethod = 'Cash';
                    if (!bookingData.cab) bookingData.cab = { name: 'Standard Cab', price: 10 };
                    if (!bookingData.distance) bookingData.distance = '0';
                    if (!bookingData.totalFare) bookingData.totalFare = '0.00';
                }
                
                return bookingData;
            }
            
            // If no data in localStorage, try to construct from URL parameters
            if (bookingId && timestamp) {
                console.log('Constructing booking data from URL parameters');
                return {
                    bookingId: bookingId,
                    timestamp: timestamp,
                    name: urlParams.get('name') || 'Guest',
                    mobile: urlParams.get('mobile') || 'N/A',
                    pickup: urlParams.get('pickup') || 'N/A',
                    dropoff: urlParams.get('dropoff') || 'N/A',
                    tripType: urlParams.get('tripType') || 'One Way',
                    paymentMethod: urlParams.get('paymentMethod') || 'Cash',
                    cab: {
                        name: urlParams.get('cabName') || 'Standard Cab',
                        price: parseFloat(urlParams.get('cabPrice')) || 10
                    },
                    distance: urlParams.get('distance') || '0',
                    totalFare: urlParams.get('totalFare') || '0.00'
                };
            }
            
            throw new Error('No booking data found');
        } catch (error) {
            console.error('Error retrieving booking data:', error);
            // Return a default booking data object with error information
            return {
                error: true,
                message: error.message,
                name: 'Guest',
                mobile: 'N/A',
                pickup: 'N/A',
                dropoff: 'N/A',
                tripType: 'One Way',
                paymentMethod: 'Cash',
                cab: { name: 'Standard Cab', price: 10 },
                distance: '0',
                totalFare: '0.00'
            };
        }
    }

    // Function to format currency
    function formatCurrency(amount) {
        return '₹' + parseFloat(amount).toFixed(2);
    }
    
    // Main function to populate invoice
    function populateInvoice() {
        console.log('Starting populateInvoice function');
        
        // Get URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        console.log('URL parameters:', Object.fromEntries(urlParams));
        
        // Get stored booking data
        const storedData = getStoredBookingData();
        console.log('Retrieved stored booking data:', storedData);
        
        // Combine URL parameters with stored data
        const bookingData = {
            ...storedData,
            name: urlParams.get('name') || storedData?.name,
            mobile: urlParams.get('mobile') || storedData?.mobile,
            pickup: urlParams.get('pickup') || storedData?.pickup,
            dropoff: urlParams.get('dropoff') || storedData?.dropoff,
            tripType: urlParams.get('tripType') || storedData?.tripType,
            paymentMethod: urlParams.get('paymentMethod') || storedData?.paymentMethod,
            cab: urlParams.get('cab') || storedData?.cab,
            distance: urlParams.get('distance') || storedData?.distance,
            totalFare: urlParams.get('totalFare') || storedData?.totalFare
        };
        
        console.log('Combined booking data:', bookingData);
        
        if (!bookingData || Object.keys(bookingData).length === 0) {
            console.error('No booking data found');
            document.getElementById('loadingMessage').textContent = 'No booking data found. Please try again.';
            return;
        }

        // Generate invoice details
        const invoiceNum = 'INV-' + Date.now().toString().slice(-6);
        const currentDate = new Date().toLocaleDateString();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7);

        // Populate customer details
        document.getElementById('customer-name').textContent = bookingData.name || bookingData.customerName || 'Guest';
        document.getElementById('customer-mobile').textContent = bookingData.mobile || bookingData.phoneNumber || bookingData.mobileNumber || 'N/A';
        document.getElementById('pickup-location').textContent = bookingData.pickup || bookingData.pickupAddress || bookingData.pickupLocation || 'N/A';
        document.getElementById('dropoff-location').textContent = bookingData.dropoff || bookingData.dropoffAddress || bookingData.dropLocation || 'N/A';

        // Populate invoice details
        document.getElementById('invoice-id').textContent = invoiceNum;
        document.getElementById('invoice-date').textContent = currentDate;
        document.getElementById('invoice-due').textContent = dueDate.toLocaleDateString();

        // Populate ride details
        document.getElementById('cab-name').textContent = 
            (bookingData.cab && bookingData.cab.name) || 
            bookingData.cabName || 
            bookingData.vehicleType || 
            'Standard Cab';
        
        // Get price per km from different possible sources
        const pricePerKm = 
            (bookingData.cab && bookingData.cab.price) || 
            bookingData.pricePerKm || 
            bookingData.rate || 
            12; // Default value
        
        document.getElementById('unit-price').textContent = formatCurrency(pricePerKm);
        
        // Handle distance - make sure it's a number
        const distance = bookingData.distance;
        console.log('Distance from booking data:', distance);
        
        // Check if distance is "Calculating..." or not a valid number
        if (distance === "Calculating..." || isNaN(parseFloat(distance))) {
            console.log('Distance is not a valid number, using default value');
            document.getElementById('distance').textContent = '0';
        } else {
            console.log('Using distance from booking data:', distance);
            document.getElementById('distance').textContent = distance;
        }

        // Calculate and populate fare details
        const distanceValue = parseFloat(distance) || 0;
        const unitPrice = parseFloat(pricePerKm) || 0;
        const subtotal = distanceValue * unitPrice;
        const tax = subtotal * 0.05;
        const total = subtotal + tax;

        console.log('Calculated fare details:', {
            distance: distanceValue,
            unitPrice: unitPrice,
            subtotal: subtotal,
            tax: tax,
            total: total
        });

        document.getElementById('ride-total').textContent = formatCurrency(subtotal);
        document.getElementById('subtotal').textContent = subtotal.toFixed(2);
        document.getElementById('tax').textContent = tax.toFixed(2);
        document.getElementById('total').textContent = total.toFixed(2);

        // Populate additional details
        document.getElementById('payment-method').textContent = 
            bookingData.paymentMethod || 
            bookingData.paymentMode || 
            'Cash';
        
        document.getElementById('trip-type').textContent = 
            bookingData.tripType || 
            'One Way';

        console.log('Invoice populated with data'); // Debug log
    }

    // Call populate function
    populateInvoice();
    
    // Add event listener for the overlay click
    document.getElementById('overlay').addEventListener('click', closePopup);
});

// Expose UI functions globally to be accessible from HTML
function showSharePopup() {
    document.getElementById('overlay').classList.add('show');
    document.getElementById('sharePopup').classList.add('show');
}

function closePopup() {
    document.getElementById('overlay').classList.remove('show');
    document.getElementById('sharePopup').classList.remove('show');
}

function printInvoice() {
    window.print();
    showSuccessMessage('Invoice is being printed!');
}

function shareViaEmail() {
    const subject = `Invoice ${document.getElementById('invoice-id').textContent}`;
    const body = `Please find your cab booking invoice attached.`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    closePopup();
    showSuccessMessage('Opening email client...');
}

function shareViaWhatsApp() {
    const text = `Your cab booking invoice ${document.getElementById('invoice-id').textContent}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    closePopup();
    showSuccessMessage('Opening WhatsApp...');
}

function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
}
