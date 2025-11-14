import React from "react";

const ReportCard = ({ title, value }) => {
    return (
        <div className="bg-white rounded-2xl shadow p-6 text-center w-56 hover:shadow-lg transition">
            <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
            <p className="text-2xl font-bold text-blue-600 mt-2">{value}</p>
        </div>
    );
};

export default ReportCard;
