"use server";

export async function lookupVehicle(idNumber: string) {
  try {
    if (!idNumber || idNumber.trim().length < 4) {
      return { error: "Valid registration number is required (min 4 characters)" };
    }

    const formattedId = idNumber.trim().toUpperCase();
    const normalizedId = formattedId.replace(/[^A-Z0-9]/g, "");

    // Dummy test vehicle to avoid consuming Surepass API credits during testing
    if (normalizedId === "UP78AB1234") {
      return {
        data: {
          client_id: "rc_v2_dummy_test_up78ab1234",
          rc_number: "UP78AB1234",
          fit_up_to: "2025-05-14",
          registration_date: "2010-05-15",
          owner_name: "ScrapCentre",
          father_name: "ScrapCentre RVSF",
          present_address: "26-A & B, Block-E, Panki, Kalpi Road, Kanpur - 208020",
          permanent_address: "26-A & B, Block-E, Panki, Kalpi Road, Kanpur - 208020",
          mobile_number: "9839447733",
          vehicle_category: "LMV",
          vehicle_category_description: "Motor Car",
          vehicle_chasi_number: "MA3EADE1S00123456",
          vehicle_engine_number: "K12MN1234567",
          maker_description: "MARUTI SUZUKI INDIA LTD",
          maker_model: "SWIFT VXI",
          body_type: "HATCHBACK",
          fuel_type: "PETROL",
          color: "PEARL ARCTIC WHITE",
          norms_type: "BHARAT STAGE IV",
          financer: "",
          financed: false,
          insurance_company: "Test General Insurance Co. Ltd.",
          insurance_policy_number: "TEST/000000000/00/000",
          insurance_upto: "2026-05-14",
          manufacturing_date: "04/2010",
          manufacturing_date_formatted: "2010-04",
          registered_at: "KANPUR NAGAR, Uttar Pradesh",
          unladen_weight: "960",
          vehicle_gross_weight: "1415",
          no_cylinders: "4",
          seat_capacity: "5",
          owner_number: "1",
          rc_status: "ACTIVE",
        },
        status_code: 200,
        success: true,
        message: null,
        message_code: "success",
      };
    }

    const token = process.env.SUREPASS_API_TOKEN;
    const publicKey = process.env.SUREPASS_PUBLIC_KEY;
    const privateKey = process.env.SUREPASS_PRIVATE_KEY;

    if (!token && !publicKey && !privateKey) {
      return { error: "Surepass API credentials are not configured on the server." };
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Set headers based on available credentials
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    } else if (publicKey && privateKey) {
      headers["X-API-Public-Key"] = publicKey;
      headers["X-API-Private-Key"] = privateKey;
      headers["Authorization"] = `Bearer ${privateKey}`;
    }

    const response = await fetch("https://kyc-api.surepass.app/api/v1/rc/rc-v2", {
      method: "POST",
      headers,
      body: JSON.stringify({
        id_number: formattedId,
        enrich: true
      })
    });

    const data = await response.json();

    if (response.ok && data.success !== false) {
      return data;
    }
    
    return { error: data.message || "Failed to retrieve vehicle details from Surepass API." };
  } catch (error: any) {
    console.error("Vehicle lookup error:", error);
    return { error: error.message || "Internal server error while fetching vehicle data" };
  }
}
