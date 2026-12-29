export const analyticsService = {
  async recordProductCreated(productName: string): Promise<void> {
    console.log("Analytics: Recording product creation...");

    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log(`Analytics: Product creation recorded - ${productName}`);
  },
};