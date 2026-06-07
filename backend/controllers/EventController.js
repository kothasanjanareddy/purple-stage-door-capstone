import Events from "../beans/Events.js";
import Member from "../beans/member.js";
import Volunteer from "../beans/volunteer.js";

// ===== EXISTING METHODS (unchanged) =====
export const createEvent = async (req, res) => {
  try {
    const event = new Events(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({message: error.message});
  }
};

export const getEvents = async (req, res) => {
  try {
    const events = await Events.find().sort({createdAt: -1});
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Events.findById(req.params.id);
    if (!event) {
      return res.status(404).json({message: "Event not found"});
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

export const updateEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    
    console.log('📝 UPDATE EVENT CALLED');
    console.log('Event ID:', eventId);
    console.log('Update data:', req.body);
    
    // Get the old event data before updating
    const oldEvent = await Events.findById(eventId);
    if (!oldEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    console.log('📋 Old event data:', {
      title: oldEvent.title,
      place: oldEvent.place,
      time: oldEvent.time
    });

    // Update the event
    const event = await Events.findByIdAndUpdate(eventId, req.body, { new: true });

    console.log('📋 New event data:', {
      title: event.title,
      place: event.place,
      time: event.time
    });

    // Check what changed and notify users
    const changes = [];
    if (oldEvent.title !== event.title) {
      changes.push(`Title changed to "${event.title}"`);
    }
    if (oldEvent.place !== event.place) {
      changes.push(`Location changed to "${event.place}"`);
    }
    if (new Date(oldEvent.time).getTime() !== new Date(event.time).getTime()) {
      changes.push(`Time changed to ${new Date(event.time).toLocaleString()}`);
    }
    if (oldEvent.description !== event.description) {
      changes.push('Description updated');
    }

    // If important changes were made, notify all confirmed registrants
    if (changes.length > 0) {
      console.log('📢 Event updated with changes:', changes);
      
      const message = `Event "${event.title}" has been updated: ${changes.join(', ')}`;
      
      console.log('📬 Preparing to send notifications...');
      
      // Send notifications asynchronously (don't wait for it)
      notifyEventRegistrants(eventId, 'event_update', message)
        .then(count => console.log(`✅ Sent ${count} notifications`))
        .catch(err => console.error('❌ Error sending notifications:', err));
    } else {
      console.log('ℹ️ No significant changes detected, skipping notifications');
    }

    res.status(200).json(event);
  } catch (error) {
    console.error('❌ Error updating event:', error);
    res.status(400).json({ message: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Events.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({message: "Event not found"});
    }
    res.status(200).json({message: "Event deleted successfully"});
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

// ===== NEW: REGISTRATION METHODS =====

/**
 * Register a user (member or volunteer) for an event
 * POST /events/:id/register
 * Body: { userId, userType: 'member' or 'volunteer' }
 */
export const registerForEvent = async (req, res) => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎫 REGISTER FOR EVENT FUNCTION CALLED");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  try {
    const {id: eventId} = req.params;
    const {userId, userType} = req.body;

    console.log("📋 Inputs:");
    console.log("  Event ID:", eventId);
    console.log("  User ID (UserAuth ID):", userId);
    console.log("  User Type:", userType);

    if (!eventId || !userId || !userType) {
      console.log("❌ Missing required fields");
      return res.status(400).json({
        message: "Missing required fields",
        received: {eventId, userId, userType},
      });
    }

    const normalizedUserType = userType.toLowerCase();
    console.log("  Normalized Type:", normalizedUserType);

    if (!["member", "volunteer"].includes(normalizedUserType)) {
      console.log("❌ Invalid user type:", normalizedUserType);
      return res.status(400).json({
        message: 'Invalid user type. Must be "member" or "volunteer"',
        received: userType,
      });
    }

    const userModel = normalizedUserType === "member" ? "Member" : "Volunteer";
    console.log("  User Model:", userModel);

    console.log("🔍 Searching for event...");
    const event = await Events.findById(eventId);
    if (!event) {
      console.log("❌ Event not found with ID:", eventId);
      return res.status(404).json({
        message: "Event not found",
        eventId,
      });
    }
    console.log("✅ Event found:", event.title);

    if (event.eventStatus === "closed" || event.eventStatus === "cancelled") {
      return res
        .status(400)
        .json({message: `Event is ${event.eventStatus} for registration`});
    }
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res
        .status(400)
        .json({message: "Registration deadline has passed"});
    }

    console.log("🔍 Searching for user by userAuthId...");
    const UserModel = normalizedUserType === "member" ? Member : Volunteer;
    const user = await UserModel.findOne({userAuthId: userId});
    if (!user) {
      return res.status(404).json({
        message: `${normalizedUserType} profile not found. Please complete your profile first.`,
        userAuthId: userId,
      });
    }
    console.log("✅ User found:", user.name || user.email);

    if (event.maxCapacity) {
      const confirmedCount =
        event.registrations?.filter((r) => r.registrationStatus === "confirmed")
          .length || 0;
      if (confirmedCount >= event.maxCapacity) {
        return res.status(400).json({message: "Event is at full capacity"});
      }
    }

    console.log("🔍 Checking for existing registration...");
    const existingRegistration = event.registrations?.find(
      (r) =>
        r.userId?.toString() === user._id.toString() &&
        r.userType === normalizedUserType
    );

   // Find this section in registerForEvent function:
if (existingRegistration) {
  if (existingRegistration.registrationStatus === 'cancelled') {
    console.log('♻️ Previous registration was cancelled — removing old record');

    // Remove cancelled registration from event
    event.registrations = event.registrations.filter(
      r => r._id.toString() !== existingRegistration._id.toString()
    );

    // Remove from user's registrations
    user.eventRegistrations = user.eventRegistrations.filter(
      r => r.eventId.toString() !== eventId
    );

    await event.save();
    await user.save();
    console.log('✅ Cancelled registration removed, ready to register again');
  } else {
    return res.status(400).json({ 
      message: 'You are already registered for this event',
      status: existingRegistration.registrationStatus
    });
  }
}

    if (!event.registrations) event.registrations = [];
    if (!user.eventRegistrations) user.eventRegistrations = [];

    console.log("💾 Adding registration to event...");
    event.registrations.push({
      userId: user._id,
      userModel,
      userType: normalizedUserType,
      registrationStatus: "pending",
      registeredAt: new Date(),
    });
    await event.save();
    console.log("✅ Event saved");

    console.log("💾 Adding registration to user...");
    user.eventRegistrations.push({
      eventId,
      registrationStatus: "pending",
      registeredAt: new Date(),
    });
    await user.save();
    console.log("✅ User saved");

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅✅✅ REGISTRATION SUCCESSFUL ✅✅✅");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      registration: {
        eventId: event._id,
        eventTitle: event.title,
        userId: user._id,
        userAuthId: userId,
        userName: user.name || user.email,
        userType: normalizedUserType,
        status: "pending",
        registeredAt: new Date(),
      },
    });
  } catch (error) {
    console.error("❌ ERROR IN REGISTRATION:", error.message);
    return res
      .status(500)
      .json({
        success: false,
        message: "Registration failed",
        error: error.message,
      });
  }
};

/**
 * Get all registrations for an event (Admin only)
 * GET /events/:id/registrations
 */
export const getEventRegistrations = async (req, res) => {
  try {
    const {id: eventId} = req.params;

    const event = await Events.findById(eventId).populate({
      path: "registrations.userId",
      select: "name email phone userAuthId",
    });

    if (!event) {
      return res.status(404).json({message: "Event not found"});
    }

    res.status(200).json({
      eventId: event._id,
      eventTitle: event.title,
      totalRegistrations: event.registrations.length,
      registrations: event.registrations,
    });
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

/**
 * Update registration status (Admin only)
 * PATCH /events/:eventId/registrations/:registrationId
 * Body: { status: 'confirmed' | 'cancelled', notes: 'optional notes' }
 */
export const updateRegistrationStatus = async (req, res) => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔄 UPDATE REGISTRATION STATUS CALLED");
  console.log("Event ID:", req.params.eventId);
  console.log("Registration ID:", req.params.registrationId);
  console.log("Body:", req.body);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  try {
    const {eventId, registrationId} = req.params;
    const {status, notes} = req.body;

    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      console.log("❌ Invalid status:", status);
      return res.status(400).json({message: "Invalid status"});
    }

    console.log("🔍 Finding event...");
    const event = await Events.findById(eventId);
    if (!event) {
      console.log("❌ Event not found");
      return res.status(404).json({message: "Event not found"});
    }
    console.log("✅ Event found:", event.title);

    console.log("🔍 Finding registration subdocument...");
    const registration = event.registrations.id(registrationId);
    if (!registration) {
      console.log("❌ Registration not found");
      return res.status(404).json({message: "Registration not found"});
    }

    console.log("✅ Registration found");
    console.log("   User ID (Member/Volunteer _id):", registration.userId);
    console.log("   User Type:", registration.userType);
    console.log("   Current Status:", registration.registrationStatus);

    // ⚠️ CRITICAL FIX: Save the Member/Volunteer _id before updating
    const memberVolunteerId = registration.userId;
    const registeredUserType = registration.userType;

    // Update registration in event
    registration.registrationStatus = status;
    if (notes) registration.notes = notes;
    if (status === "confirmed") {
      registration.confirmedAt = new Date();
      console.log("✅ Set confirmedAt timestamp");
    }
    if (status === "cancelled") {
      registration.cancelledAt = new Date();
      console.log("✅ Set cancelledAt timestamp");
    }

    console.log("💾 Saving event...");
    await event.save();
    console.log("✅ Event saved");

    // Update user's registration
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("💾 Updating user document...");
    console.log("   Looking for user with _id:", memberVolunteerId);
    console.log("   User type:", registeredUserType);

    // ⚠️ FIX: Use the Member/Volunteer _id directly (not userAuthId)
    const UserModel = registeredUserType === "member" ? Member : Volunteer;
    console.log("   Using model:", UserModel.modelName);

    const user = await UserModel.findById(memberVolunteerId);

    if (!user) {
      console.log("⚠️ Warning: User not found with _id:", memberVolunteerId);
      console.log("   Event registration updated, but user document not found");
      console.log("   This may happen if user was deleted");
    } else {
      console.log("✅ User found:", user.name || user.email);

      const userRegistration = user.eventRegistrations?.find(
        (r) => r.eventId.toString() === eventId
      );

      if (userRegistration) {
        console.log("✅ User registration found, updating...");
        userRegistration.registrationStatus = status;
        if (notes) userRegistration.notes = notes;
        if (status === "confirmed") userRegistration.confirmedAt = new Date();
        if (status === "cancelled") userRegistration.cancelledAt = new Date();

        await user.save();
        console.log("✅ User document saved");
        // ===== SEND NOTIFICATION TO USER =====
if (status === 'confirmed') {
  console.log('📬 Sending approval notification to user...');
  
  if (!user.notifications) user.notifications = [];
  
  user.notifications.push({
    type: 'registration_approved',
    eventId: event._id,
    eventTitle: event.title,
    message: `Your registration for "${event.title}" has been approved!`,
    createdAt: new Date()
  });
  
  await user.save();
  console.log('✅ Approval notification sent');
  
} else if (status === 'cancelled') {
  console.log('📬 Sending rejection notification to user...');
  
  if (!user.notifications) user.notifications = [];
  
  user.notifications.push({
    type: 'registration_rejected',
    eventId: event._id,
    eventTitle: event.title,
    message: `Your registration for "${event.title}" has been rejected. ${notes ? 'Reason: ' + notes : ''}`,
    createdAt: new Date()
  });
  
  await user.save();
  console.log('✅ Rejection notification sent');
}
// ====================================
      } else {
        console.log("⚠️ Event registration not found in user document");
      }
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅✅✅ STATUS UPDATE SUCCESSFUL ✅✅✅");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    return res.status(200).json({
      success: true,
      message: "Registration status updated",
      registration: {
        _id: registration._id,
        userId: registration.userId,
        userType: registration.userType,
        registrationStatus: registration.registrationStatus,
        notes: registration.notes,
        confirmedAt: registration.confirmedAt,
        cancelledAt: registration.cancelledAt,
      },
    });
  } catch (error) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.error("❌❌❌ ERROR UPDATING STATUS:");
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    return res.status(500).json({
      success: false,
      message: "Failed to update registration status",
      error: error.message,
    });
  }
};

/**
 * Cancel registration (User or Admin)
 * DELETE /events/:eventId/registrations/:userId
 * Query params: ?userType=member|volunteer
 */
export const cancelRegistration = async (req, res) => {
  try {
    const {eventId, userId} = req.params;
    const {userType} = req.query;

    const normalizedUserType = userType?.toLowerCase();
    if (!["member", "volunteer"].includes(normalizedUserType)) {
      return res.status(400).json({message: "Invalid user type"});
    }

    const event = await Events.findById(eventId);
    if (!event) {
      return res.status(404).json({message: "Event not found"});
    }

    const UserModel = normalizedUserType === "member" ? Member : Volunteer;
    const user = await UserModel.findOne({userAuthId: userId});
    if (!user) {
      return res
        .status(404)
        .json({message: `${normalizedUserType} profile not found`});
    }

    const registration = event.registrations.find(
      (r) =>
        r.userId?.toString() === user._id.toString() &&
        r.userType === normalizedUserType
    );
    if (!registration) {
      return res.status(404).json({message: "Registration not found in event"});
    }

    registration.registrationStatus = "cancelled";
    registration.cancelledAt = new Date();
    await event.save();

    const userRegistration = user.eventRegistrations.find(
      (r) => r.eventId.toString() === eventId
    );
    if (userRegistration) {
      userRegistration.registrationStatus = "cancelled";
      userRegistration.cancelledAt = new Date();
      await user.save();
    }

    return res
      .status(200)
      .json({message: "Registration cancelled successfully"});
  } catch (error) {
    console.error("❌ ERROR cancelRegistration:", error.message);
    return res.status(500).json({message: error.message});
  }
};

/**
 * Get user's registered events
 * GET /events/my-registrations/:userId
 * Query params: ?userType=member|volunteer&status=pending|confirmed|cancelled
 */
export const getUserRegistrations = async (req, res) => {
  try {
    const {userId} = req.params;
    const {userType, status} = req.query;

    const normalizedUserType = userType?.toLowerCase();
    if (!["member", "volunteer"].includes(normalizedUserType)) {
      return res.status(400).json({message: "Invalid user type"});
    }

    const UserModel = normalizedUserType === "member" ? Member : Volunteer;
    const user = await UserModel.findOne({userAuthId: userId}).populate(
      "eventRegistrations.eventId"
    );

    if (!user) {
      return res
        .status(404)
        .json({message: `${normalizedUserType} profile not found`});
    }

    let registrations = user.eventRegistrations || [];

    if (status) {
      registrations = registrations.filter(
        (r) => r.registrationStatus === status
      );
    } else {
      registrations = registrations.filter(
        (r) => r.registrationStatus !== "cancelled"
      );
    }

    return res.status(200).json({
      userId: user._id,
      userName: user.name || user.email,
      userType: normalizedUserType,
      totalRegistrations: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error("❌ ERROR getUserRegistrations:", error.message);
    return res.status(500).json({message: error.message});
  }
};
