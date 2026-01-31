Business logic
Principal model User
User model is the main model
the ranks in User model are
Admin
Staff
Active User

this model only provide permissions to acces the app, for admin full access, staff is limited access administrated by the Admin in the Django ORM and active user will have access to customer views only ranked in model UserProfile

For Customer SalonOwner
- The customer SalonOwner can create its account by purchasing the package directly in website or can be registered by admin or by the staff members
- The SalonOwner should select the plan and the billing cycle
- If free plan has being chosen the app will be activated as in basic plan but only for 30 days
- On access the app the owner should create a Salon, which is the location, after creating the Salon, the SalonOwner should be granted to create SalonStaffMembers and ClientUser, (ClientUser will be renamed as SalonClient)
- SalonOwnerStaffMembers are liked to a Salon Location, but can be linked to another Salon of the same SalonOwner
- SalonOwner can create the amount of locations approved by Admin or by StaffMembers

To create Events
- A SalonOwnwer need at least 1 Salon
- An appointment need to be scheduled through website or directly by the SalonOwner or by one SalonStaffMember
- After the appointment the SalonOwneer or the Satffmember can create an EventHost which is the customer, the person who rents the party place to host an event by first selecting a SalonPlan which should be created prior creating any events





