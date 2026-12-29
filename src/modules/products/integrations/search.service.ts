export const searchService = {
  async indexProduct(productName: string): Promise<void> {
    console.log("Search: Indexing product...");

    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log(`Search: Product indexed - ${productName}`);
  },
};