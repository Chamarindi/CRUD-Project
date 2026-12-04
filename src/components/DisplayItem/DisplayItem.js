import React from 'react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import autoTable from 'jspdf-autotable';
import jsPDF from "jspdf";

function DisplayItem() {
    const [inventory, setInventory] = useState([]);
    const {id} = useParams();

    useEffect(() => {
        loadInventory();
    }, []);

    const loadInventory = async () => {
        const result = await axios.get("http://localhost:8081/inventory");
        setInventory(result.data);
    }
    const UpdateNavigate = (id) => {
        window.location.href = `/updateItem/${id}`;
    }

    const deleteItem = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this item?")
        if (confirmDelete) {
            try {
                await axios.delete(`http://localhost:8081/inventory/${id}`);

                loadInventory();
                alert("Item deleted successfully");
            } catch (error) {
                alert("Error deleting item");
            }
        }
    }

    //Pdf Generation
    const generatePDF = (inventory) => {
         const doc = new jsPDF("portrait");

         //PDF Title
         doc.text("Inventory item List", 20, 20);

         //prepare data for the table
         const tableData= inventory.map(item => [
            item.itemId,
            item.itemName,
            item.itemCategory,
            item.itemQty,
            item.itemDetails,
         ]);

         //Add Table to pdf
         autoTable(doc,{
            head: [['Item ID', 'Item Name', 'Category', 'Quantity', 'Details']],
            body: tableData,
            startY:20,
         });
         
         //save the pdf
            doc.save("Inventory_item_list.pdf");
    }
     return (
        <div>
            <h2>Inventory Item</h2>
            <button onClick={() => generatePDF(inventory)}>Generate PDF</button>
            <table>
    <thead>
    <tr>
      <th>Item ID</th>
      <th>Item</th>
      <th>Item Name</th>
      <th>Category</th>
      <th>Quantity</th>
      <th>Details</th>
      <th>Action</th>
    </tr>
    </thead>
<tbody>
  {inventory.map((item, index) => (
    <tr key={index}>
      <td>{item.itemId}</td>
      <td>
        <img src={`http://localhost:8081/uploads/${item.itemImage}`} alt={item.itemName} width="100" height="100" />
      </td>
      <td>{item.itemName}</td>
      <td>{item.itemCategory}</td>
      <td>{item.itemQty}</td>
      <td>{item.itemDetails}</td>

      <td>
         <button onClick={() => UpdateNavigate(item.id)}>Update</button>
         <button onClick={() => {deleteItem(item.id)}}>Delete</button>
      </td>
         
    </tr>
    
  ))}
  </tbody>
</table>
        </div>
    );
}

export default DisplayItem;