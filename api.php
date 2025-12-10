<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

// Get database connection
$conn = getConnection();

// Handle GET requests (Read)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['action']) && $_GET['action'] === 'read') {
        $sql = "SELECT * FROM contacts ORDER BY id DESC";
        $result = $conn->query($sql);
        
        $contacts = array();
        if ($result->num_rows > 0) {
            while($row = $result->fetch_assoc()) {
                $contacts[] = array(
                    'id' => (int)$row['id'],
                    'fullName' => $row['full_name'],
                    'phone' => $row['phone'],
                    'email' => $row['email'],
                    'address' => $row['address'],
                    'imageUrl' => $row['image_url'],
                    'notes' => $row['notes']
                );
            }
        }
        
        echo json_encode(array('success' => true, 'contacts' => $contacts));
    }
}

// Handle POST requests (Create, Update, Delete)

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    
    switch ($action) {
        case 'create':
            $contact = $input['contact'];
            $stmt = $conn->prepare("INSERT INTO contacts (full_name, phone, email, address, image_url, notes) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("ssssss", 
                $contact['fullName'], 
                $contact['phone'], 
                $contact['email'], 
                $contact['address'], 
                $contact['imageUrl'], 
                $contact['notes']
            );
            
            if ($stmt->execute()) {
                echo json_encode(array('success' => true, 'message' => 'Contact created successfully', 'id' => $conn->insert_id));
            } else {
                echo json_encode(array('success' => false, 'message' => 'Error creating contact: ' . $conn->error));
            }
            $stmt->close();
            break;
            
        case 'update':
            $contact = $input['contact'];
            $stmt = $conn->prepare("UPDATE contacts SET full_name=?, phone=?, email=?, address=?, image_url=?, notes=? WHERE id=?");
            $stmt->bind_param("ssssssi", 
                $contact['fullName'], 
                $contact['phone'], 
                $contact['email'], 
                $contact['address'], 
                $contact['imageUrl'], 
                $contact['notes'],
                $contact['id']
            );
            
            if ($stmt->execute()) {
                echo json_encode(array('success' => true, 'message' => 'Contact updated successfully'));
            } else {
                echo json_encode(array('success' => false, 'message' => 'Error updating contact: ' . $conn->error));
            }
            $stmt->close();
            break;
            
        case 'delete':
            $id = $input['id'];
            $stmt = $conn->prepare("DELETE FROM contacts WHERE id=?");
            $stmt->bind_param("i", $id);
            
            if ($stmt->execute()) {
                echo json_encode(array('success' => true, 'message' => 'Contact deleted successfully'));
            } else {
                echo json_encode(array('success' => false, 'message' => 'Error deleting contact: ' . $conn->error));
            }
            $stmt->close();
            break;
            
        case 'deleteAll':
            $sql = "TRUNCATE TABLE contacts";
            
            if ($conn->query($sql)) {
                echo json_encode(array('success' => true, 'message' => 'All contacts deleted successfully'));
            } else {
                echo json_encode(array('success' => false, 'message' => 'Error deleting contacts: ' . $conn->error));
            }
            break;
            
        default:
            echo json_encode(array('success' => false, 'message' => 'Invalid action'));
            break;
    }
}

$conn->close();
?>