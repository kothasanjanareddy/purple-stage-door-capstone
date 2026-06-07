import axiosInstance from "./axiosInstance";

// ===== Register user for an event =====
export const registerForEvent = async (eventId, userId, userType) => {
  const response = await axiosInstance.post(`/events/${eventId}/register`, {
    userId,
    userType,
  });
  return response.data;
};

// ===== Get user's registered events =====
export const getMyRegistrations = async (userId, userType, status = null) => {
  const params = new URLSearchParams({ userType });
  if (status) params.append("status", status);

  const response = await axiosInstance.get(
    `/events/my-registrations/${userId}?${params.toString()}`
  );
  return response.data;
};

// ===== Cancel registration =====
export const cancelRegistration = async (eventId, userId, userType) => {
  const response = await axiosInstance.delete(
    `/events/${eventId}/registrations/${userId}?userType=${userType}`
  );
  return response.data;
};

// ===== Admin: Get all registrations for an event =====
export const getEventRegistrations = async (eventId) => {
  const response = await axiosInstance.get(`/events/${eventId}/registrations`);
  return response.data;
};

// ===== Admin: Update registration status =====
export const updateRegistrationStatus = async (eventId, registrationId, status, notes = "") => {
  console.log('📤 API Call: Updating registration');
  console.log('   Event ID:', eventId);
  console.log('   Registration ID:', registrationId);
  console.log('   Status:', status);
  console.log('   Notes:', notes);
  
  try {
    const response = await axiosInstance.patch(
      `/events/${eventId}/registrations/${registrationId}`,
      { status, notes }
    );
    
    console.log('✅ API Response:', response.data);
    return response.data;
    
  } catch (error) {
    console.error('❌ API Error:', error.response?.data || error.message);
    console.error('   Status Code:', error.response?.status);
    console.error('   URL:', error.config?.url);
    throw error;
  }
};