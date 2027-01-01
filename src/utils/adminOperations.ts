
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useAdminOperations = () => {
  const { toast } = useToast();

  const addCategory = async (categoryData: { name: string; description: string }, refetchData: () => Promise<void>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{
          name: categoryData.name,
          description: categoryData.description,
          is_active: true
        }])
        .select()
        .single();

      if (error) throw error;

      await refetchData();
      
      toast({
        title: "Category Added",
        description: `${categoryData.name} category has been added.`,
      });
    } catch (error) {
      console.error('Error adding category:', error);
      toast({
        title: "Error",
        description: "Failed to add category.",
        variant: "destructive",
      });
    }
  };

  const updateCategory = async (categoryId: string, categoryData: { name: string; description: string }, refetchData: () => Promise<void>) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({
          name: categoryData.name,
          description: categoryData.description
        })
        .eq('id', categoryId);

      if (error) throw error;

      await refetchData();
      
      toast({
        title: "Category Updated",
        description: `${categoryData.name} category has been updated.`,
      });
    } catch (error) {
      console.error('Error updating category:', error);
      toast({
        title: "Error",
        description: "Failed to update category.",
        variant: "destructive",
      });
    }
  };

  const deleteCategory = async (categoryId: string, refetchData: () => Promise<void>) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ is_active: false })
        .eq('id', categoryId);

      if (error) throw error;

      await refetchData();
      
      toast({
        title: "Category Deleted",
        description: "Category has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        title: "Error",
        description: "Failed to delete category.",
        variant: "destructive",
      });
    }
  };

  const updateProductPrice = async (
    productId: string, 
    newPrice: number, 
    products: any[], 
    updateProductData: (id: string, data: any) => Promise<void>,
    createNotification: (data: any) => Promise<void>
  ) => {
    try {
      const product = products.find(p => p.id === productId);
      if (!product) return;

      await updateProductData(productId, { ...product, standard_price: newPrice });
      
      await createNotification({
        recipient_type: 'vendor',
        recipient_id: product.vendor_id,
        title: 'Product Price Updated',
        message: `Admin has updated the price for ${product.product_name} to $${newPrice}`,
        type: 'info',
        is_read: false
      });

      toast({
        title: "Price Updated",
        description: "Product price has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating product price:', error);
      toast({
        title: "Error",
        description: "Failed to update product price.",
        variant: "destructive",
      });
    }
  };

  const updateTransaction = async (transactionId: string, status: 'pending' | 'completed' | 'disputed', refetchData: () => Promise<void>) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', transactionId);

      if (error) throw error;

      await refetchData();
      
      toast({
        title: "Transaction Updated",
        description: `Transaction status updated to ${status}.`,
      });
    } catch (error) {
      console.error('Error updating transaction:', error);
      toast({
        title: "Error",
        description: "Failed to update transaction.",
        variant: "destructive",
      });
    }
  };

  const updateTicketStatus = async (
    ticketId: string, 
    status: 'open' | 'in_progress' | 'resolved' | 'closed',
    updateSupportTicketStatus: (id: string, status: string) => Promise<void>
  ) => {
    try {
      await updateSupportTicketStatus(ticketId, status);
      
      toast({
        title: "Ticket Updated",
        description: `Support ticket status updated to ${status}.`,
      });
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast({
        title: "Error",
        description: "Failed to update ticket status.",
        variant: "destructive",
      });
    }
  };

  return {
    addCategory,
    updateCategory,
    deleteCategory,
    updateProductPrice,
    updateTransaction,
    updateTicketStatus
  };
};
