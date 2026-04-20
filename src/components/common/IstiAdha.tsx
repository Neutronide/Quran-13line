export function IstiAdha({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-primary rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
        <div className="font-quran text-3xl text-gold mb-3" dir="rtl">
          أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ
        </div>
        <p className="text-main font-semibold mb-1">أعوذ بالله من الشيطان الرجيم</p>
        <p className="text-sub text-sm mb-4">
          "I seek refuge in Allah from the accursed devil"
        </p>
        <p className="text-sub text-xs mb-6">
          It is sunnah to recite this before beginning your recitation of the Holy Quran.
        </p>
        <button
          onClick={onDismiss}
          className="w-full bg-accent text-gold py-3 rounded-xl font-medium"
        >
          Begin Reading
        </button>
      </div>
    </div>
  )
}
