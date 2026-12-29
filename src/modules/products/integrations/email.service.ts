export const emailService = {
  async sendProductCreatedEmail(productName: string): Promise<void> {
    console.log("Email: Sending product notification...");

    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`Email: Notification sent for ${productName}`);
    // throw new Error("Email service is unavailable"); 
  },
};