# equipIT

equipIT is a simplified, centralized, and budget-friendly platform for basic ITAM needs.  The site is currently implemented through Google Workspace (specifically, App Script in Google Sheets) and requires basic programming knowledge.

What it includes:
- ### Onboarding Form:
	- **This form compiles basic user information and details about their given computer.**
		 - New: adds to directory
	   - Rehired: rewrite previous info in directory

	- Sections:
		 - Employee Data: Employee’s basic HR data (ie. name, direct supervisor email, etc.)
		- Computer Information: Unique computer specifications of the device assigned to the employee (ie. Serial Number, MAC address, software, etc.)
		- Administrative Notes: Include any specific notes (ie. admin rights, etc) and associated order numbers

- ### Offboarding Form
	- **If an employee is leaving an organization, technicians should fill out the form to generate an Equipment Collection Checklist.**  The form sends the email to the responder upon submission.

	- Techs are responsible for making arrangements with the leaving staff member to collect their hardware and deactivate their software and accounts.

- ### Update Records Form
	- This form is identical to the onboarding form.  **However, IT staff are expected to only fill out the fields that need updates.**
	 - The directory will **automatically** update with the new information after the form is submitted.

- ### Directory Search
	- **IT teams can search for computer inventory information through:**
		 - Staff’s Name
	   - Staff’s Email Address
	    - Computer Name
	    - Device Serial Number
	    - Device MAC Address
	- Successful search results will display the staff member and their computer’s information.  It will also note if they are still an active member of the organization or has left.

## Compiling Project in App Script
1. Open a Google Sheet. Name the project equipIT.
2. Rename the sheet/tab at the bottom of your window: Staff_Directory
3. Locate *Tools* on the top of your screen.  Click on *Create a new form*. Create 3 forms and name them each as **_Onboarding_**, **_Offboarding_**, and **_Staff_Updates_**.
4. Format the questions for each form accordingly.  The questions can be found [here](https://docs.google.com/document/d/19jKgvWUs6JKobclSEef6v4RnhAzatcvpCho9v0wMSpE/edit?usp=sharing).  Publish the forms to retrieve the responder links.
5. Locale *Extensions* on the top of your screen. Click on *App Script*.
6. Create an Index.html file.  Copy the contents of Index.html in this repo to the html file in your App Script.
7. Create a Code.gs file.  Copy the contents of Code.gs in this repo to the gs file in your App Script.
	- Replace the Google Form links with the published links from your own forms.
8. To deploy, follow [these instructions](https://developers.google.com/apps-script/concepts/deployments#create-versioned).
