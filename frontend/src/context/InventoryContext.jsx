import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

/* ================================
   CONTEXT CREATION
================================ */
const InventoryContext = createContext();
export const useInventory = () => useContext(InventoryContext);

/* ================================
   PROVIDER
================================ */
export const InventoryProvider = ({ children }) => {

  /* -------- UI STATE -------- */
  const [activePage, setActivePage] = useState("analysis");

  /* -------- DATA STATES -------- */
  const [items, setItems] = useState([]);
  const [bills, setBills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  /* ================================
     INVENTORY APIs
  ================================ */

  // Fetch all inventory items
  const getItems = async () => {
    const res = await axios.get("http://localhost:5561/api/inventory");
    setItems(res.data);
  };

  // Add new inventory item
  const addItem = async (data) => {
    const { name, category, quantity, minstock, cost, price } = data;

    const res = await axios.post(
      "http://localhost:5561/api/addinventory",
      { name, category, quantity, minstock, cost, price }
    );

    if (res.status === 201) {
      toast.success("Item added successfully");
      getItems();
      getLastUpdated();
    }
  };

  // Update existing item
  const updateItem = async (id, data) => {
    const { name, category, quantity, minstock, cost, price } = data;

    const res = await axios.put(
      `http://localhost:5561/api/updateinventory/${id}`,
      { name, category, quantity, minstock, cost, price }
    );

    if (res.status === 200) {
      toast.success("Item updated successfully");
      getItems();
      getLastUpdated();
    }
  };

  // Delete inventory item
  const deleteInventory = async ({ id }) => {
    await axios.delete(`http://localhost:5561/api/deleteitem/${id}`);
    toast.error("Item deleted");
    getItems();
    getLastUpdated();
  };

  /* ================================
     BILL APIs
  ================================ */

  // Fetch bills
  const getBills = async () => {
    const res = await axios.get("http://localhost:5561/api/bills");
    setBills(res.data);
  };

  // Add bill
  const addBill = async (data) => {
    const { date, items, total, totalcost, totalprofit } = data;

    const res = await axios.post("http://localhost:5561/api/addbill", {
      date,
      items,
      total,
      totalcost,
      totalprofit,
    });

    if (res.status === 201) {
      toast.success("Bill created successfully");
      getBills();
    }
  };

  /* ================================
     CATEGORY APIs
  ================================ */

  // Fetch categories
  const getCategories = async () => {
    const res = await axios.get("http://localhost:5561/api/categories");
    setCategories(res.data);
  };

  // Add category
  const addCategory = async (category) => {
    const res = await axios.post(
      "http://localhost:5561/api/createcategory",
      { category }
    );

    if (res.status === 201) {
      toast.success("Category added");
      getCategories();
    }
  };

  // Delete category
  const deleteCategory = async (id) => {
    await axios.delete(`http://localhost:5561/api/deletecategory/${id}`);
    toast.error("Category deleted");
    getCategories();
  };

  /* ================================
     LAST UPDATED
  ================================ */

  // Fetch last updated time
  const getLastUpdated = async () => {
    const res = await axios.get("http://localhost:5561/api/last-updated");

    setLastUpdated(
      res.data.lastUpdated
        ? new Date(res.data.lastUpdated).toLocaleString()
        : "No updates yet"
    );
  };

  /* ================================
     INITIAL LOAD
  ================================ */
  useEffect(() => {
    getItems();
    getBills();
    getCategories();
    getLastUpdated();
  }, []);

  /* ================================
     PROVIDER EXPORT
  ================================ */
  return (
    <InventoryContext.Provider
      value={{
        activePage, setActivePage,
        items, bills, categories,
        addItem, updateItem, deleteInventory,
        addCategory, deleteCategory,
        addBill,
        lastUpdated,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};
