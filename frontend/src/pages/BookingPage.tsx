import { useParams } from 'react-router-dom';

export default function BookingPage() {
  const { institutionId } = useParams();
  
  return (
    <div className="container-xl py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">예약하기</h1>
      <p className="text-gray-600">요양원 ID: {institutionId} 예약 (준비 중)</p>
    </div>
  );
}
