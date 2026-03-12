import Array "mo:core/Array";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  public type SpinResult = {
    value : Float;
    timestamp : Int;
  };

  module SpinResult {
    public func compare(spinResult1 : SpinResult, spinResult2 : SpinResult) : Order.Order {
      Int.compare(spinResult1.timestamp, spinResult2.timestamp);
    };
  };

  public type UserProfile = {
    username : Text;
    score : Float;
  };

  module UserProfile {
    public func compareByScore(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Float.compare(profile1.score, profile2.score);
    };
  };

  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let profiles = Map.empty<Principal, UserProfile>();
  let spinHistories = Map.empty<Principal, [SpinResult]>();

  let validSpinValues : [Float] = [1.0, 0.75, 0.50, 0.25, -1.0, -0.75, -0.50, -0.25];

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func spin(value : Float) : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can spin");
    };

    // Validate spin value
    let isValid = validSpinValues.find(func(v) { v == value });
    switch (isValid) {
      case (null) { Runtime.trap("Invalid spin value") };
      case (?_) {};
    };

    // Get or create user profile (auto-create with default username if not set yet)
    let currentProfile = switch (profiles.get(caller)) {
      case (null) { { username = "Player"; score = 0.0 } };
      case (?profile) { profile };
    };

    // Update score
    let newScore = currentProfile.score + value;
    let updatedProfile : UserProfile = {
      username = currentProfile.username;
      score = newScore;
    };
    profiles.add(caller, updatedProfile);

    // Add to history
    let spinResult : SpinResult = {
      value = value;
      timestamp = Time.now();
    };
    let currentHistory = switch (spinHistories.get(caller)) {
      case (null) { [] };
      case (?history) { history };
    };
    let updatedHistory = [spinResult].concat(currentHistory);
    spinHistories.add(caller, updatedHistory);

    newScore;
  };

  public query ({ caller }) func getLast10Spins() : async [SpinResult] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view spin history");
    };

    switch (spinHistories.get(caller)) {
      case (null) { [] };
      case (?history) {
        let size = history.size();
        if (size <= 10) {
          history;
        } else {
          // Take the first 10 elements (most recent, since we prepend)
          Array.tabulate<SpinResult>(10, func(i) { history[i] });
        };
      };
    };
  };
};
