import React, { useState } from "react";
import styles from "./RoomGame.module.css";
import { postRoomAction } from "../endpoints/room_action_POST.schema";
import type { RoomState, RoomBuild, RoomUnit } from "../helpers/gameEngine";

type Props = {
  roomId: string;
  gameState: RoomState;
  userId: number;
  isHost: boolean;
  isSpectator: boolean;
  onState: (state: RoomState) => void;
};

type ResourceKey = keyof RoomState["kingdoms"][number]["resources"];

const resourceLabels: { key: ResourceKey; label: string }[] = [
  { key: "gold", label: "سکه" },
  { key: "wood", label: "چوب" },
  { key: "stone", label: "سنگ" },
  { key: "iron", label: "آهن" },
  { key: "food", label: "آذوقه" },
  { key: "leather", label: "چرم" },
];

const buildOptions: { kind: RoomBuild; label: string }[] = [
  { kind: "house", label: "خانه" },
  { kind: "farm", label: "مزرعه" },
  { kind: "wood", label: "چوب‌بری" },
  { kind: "quarry", label: "معدن سنگ" },
  { kind: "mine", label: "معدن آهن" },
  { kind: "hunt", label: "شکارگاه" },
  { kind: "market", label: "بازار" },
  { kind: "barracks", label: "سربازخانه" },
  { kind: "archery", label: "کمان‌سازی" },
  { kind: "stable", label: "اصطبل" },
  { kind: "wall", label: "دیوار" },
  { kind: "tower", label: "برج" },
  { kind: "moat", label: "خندق" },
  { kind: "park", label: "باغ" },
];

const unitOptions: { kind: RoomUnit; label: string }[] = [
  { kind: "guard", label: "نگهبان" },
  { kind: "archer", label: "کماندار" },
  { kind: "cavalry", label: "سواره‌نظام" },
  { kind: "engineer", label: "مهندس" },
];

export function RoomGame({ roomId, gameState, userId, isHost, isSpectator, onState }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tax, setTax] = useState(0);
  const [tradeTarget, setTradeTarget] = useState(0);
  const [tradeResource, setTradeResource] = useState<ResourceKey>("wood");
  const [tradeAmount, setTradeAmount] = useState(20);
  const [letterText, setLetterText] = useState("");
  const [selectedTroops, setSelectedTroops] = useState<string[]>([]);

  const me = gameState.kingdoms.find((kingdom) => kingdom.userId === String(userId));
  const targets = gameState.kingdoms.filter((kingdom) => kingdom.id !== me?.id && kingdom.alive);
  const targetId = targets.some((kingdom) => kingdom.id === tradeTarget) ? tradeTarget : (targets[0]?.id ?? 0);
  const requests = gameState.requests || [];
  const letters = gameState.letters || [];
  const recentRequests = requests.slice(-6);

  const act = async (command: Record<string, unknown>) => {
    if (!me) return;
    setBusy(true);
    setError("");
    try {
      const result = await postRoomAction({ ...command, roomId } as any);
      onState(result.gameState);
    } catch (e) {
      setError(e instanceof Error ? e.message : "فرمان اجرا نشد.");
    } finally {
      setBusy(false);
    }
  };

  const build = (kind: RoomBuild) => {
    if (!me) return;
    const spots = Array.from({ length: 80 }, (_, index) => {
      const angle = index * 2.399;
      const radius = 4 + Math.sqrt(index) * 1.3;
      return [Math.round(me.x + Math.cos(angle) * radius), Math.round(me.y + Math.sin(angle) * radius)];
    });
    const spot = spots.find(([x, y]) =>
      x >= 0 &&
      x <= 80 &&
      y >= 0 &&
      y <= 80 &&
      Math.hypot(me.x - x, me.y - y) <= 17 &&
      !me.buildings.some((building) => Math.hypot(building.x - x, building.y - y) < 1.8)
    );
    if (!spot) {
      setError("فضای خالی برای ساخت پیدا نشد.");
      return;
    }
    void act({ type: "build", kind, x: spot[0], y: spot[1] });
  };

  const moveTroops = (x: number, y: number) => {
    if (!me || !me.troops.length) return;
    const command = { type: "move", x, y, ...(selectedTroops.length ? { troopIds: selectedTroops } : {}) };
    void act(command).then(() => setSelectedTroops([]));
  };

  if (!me && !isSpectator) {
    return <div className={styles.missing}>قلمرو این بازیکن در وضعیت بازی پیدا نشد.</div>;
  }

  return (
    <section className={styles.game}>
      <header className={styles.heading}>
        <div>
          <small>میدان مشترک · روز {gameState.day}</small>
          <h2>{gameState.phase === "finished" ? "نبرد پایان یافت" : "فرماندهی قلمرو"}</h2>
        </div>
        <span>
          {gameState.phase === "finished"
            ? "پیروز: " + (gameState.kingdoms.find((kingdom) => kingdom.alive)?.name || "نامشخص")
            : "نسخهٔ ۰.۱.۰ · همگام‌سازی " + gameState.revision}
        </span>
      </header>

      <div className={styles.layout}>
        <div className={styles.world}>
          <div className={styles.mapTitle}>نقشهٔ قلمروها · {gameState.terrain}</div>
          <div
            className={styles.mapBoard}
            data-terrain={gameState.terrain}
            onClick={(event) => {
              if (isSpectator || !me || !me.troops.length) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = Math.max(0, Math.min(80, Math.round(((event.clientX - rect.left) / rect.width) * 80)));
              const y = Math.max(0, Math.min(80, Math.round(((event.clientY - rect.top) / rect.height) * 80)));
              moveTroops(x, y);
            }}
          >
            {gameState.kingdoms.filter((kingdom) => kingdom.alive).map((kingdom) => (
              <div
                key={kingdom.id}
                className={styles.mapMarker}
                style={{ left: (kingdom.x / 80 * 100) + "%", top: (kingdom.y / 80 * 100) + "%", borderColor: kingdom.color }}
              >
                <span style={{ background: kingdom.color }}>♜</span>
                <small>{kingdom.name}</small>
              </div>
            ))}
            {gameState.kingdoms.flatMap((kingdom) => kingdom.buildings.map((building) => (
              <i
                key={kingdom.id + "-building-" + building.id}
                className={styles.buildingMarker}
                style={{ left: (building.x / 80 * 100) + "%", top: (building.y / 80 * 100) + "%", borderColor: kingdom.color }}
              />
            )))}
            {gameState.kingdoms.flatMap((kingdom) => kingdom.troops.map((troop) => (
              <i
                key={kingdom.id + "-" + troop.id}
                className={selectedTroops.includes(troop.id) ? styles.selectedTroop : styles.troopMarker}
                style={{ left: (troop.x / 80 * 100) + "%", top: (troop.y / 80 * 100) + "%", background: kingdom.color }}
                onClick={(event) => {
                  event.stopPropagation();
                  if (isSpectator || kingdom.userId !== String(userId)) return;
                  setSelectedTroops((current) => current.includes(troop.id) ? current.filter((id) => id !== troop.id) : [...current, troop.id]);
                }}
              />
            )))}
          </div>
          <p className={styles.mapHint}>{isSpectator ? "حالت تماشا · نقشه فقط خواندنی است" : selectedTroops.length ? `${selectedTroops.length} نیرو انتخاب شده؛ مقصد را روی نقشه لمس کن.` : "برای انتخاب گروه، نشان نیرو را لمس کن؛ سپس مقصد را روی نقشه انتخاب کن."}</p>

          <div className={styles.kingdoms}>
            {gameState.kingdoms.map((kingdom) => (
              <article
                key={kingdom.id}
                className={kingdom.userId === String(userId) ? styles.own : !kingdom.alive ? styles.fallen : styles.kingdom}
                style={{ borderColor: kingdom.color }}
              >
                <div className={styles.flag} style={{ background: kingdom.color }}>♛</div>
                <div className={styles.realmName}>
                  <b>{kingdom.name}</b>
                  <small>
                    {kingdom.userId === String(userId)
                      ? "قلمرو شما"
                      : kingdom.alive ? "پادشاه همسایه" : "قلمرو سقوط کرده"}
                  </small>
                </div>
                <div className={styles.realmStats}>
                  <span>رضایت <b>{Math.round(kingdom.morale)}٪</b></span>
                  <span>استحکامات <b>{Math.round(kingdom.fortification)}٪</b></span>
                  <span>جمعیت <b>{kingdom.population}</b></span>
                  <span>سپاه <b>{kingdom.troops.length}</b></span>
                </div>
              </article>
            ))}
          </div>

          <h3>وقایع میدان</h3>
          <div className={styles.log}>
            {gameState.log.slice(0, 6).map((line, index) => <p key={index}>◆ {line}</p>)}
          </div>
        </div>

        <aside className={styles.commands}>
          {isSpectator ? (
            <>
              <h3>حالت تماشا</h3>
              <p className={styles.busy}>شما تماشاگر این میدان هستید؛ وضعیت قلمروها و گزارش روزانه به‌صورت زنده نمایش داده می‌شود.</p>
              <h3>قلمروهای میدان</h3>
              <div className={styles.resources}>
                {gameState.kingdoms.map((kingdom) => (
                  <div key={kingdom.id}>
                    <span>{kingdom.name}</span>
                    <b>{kingdom.alive ? "فعال" : "سقوط"}</b>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3>منابع قلمرو شما</h3>
              <div className={styles.resources}>
                {resourceLabels.map((resource) => (
                  <div key={resource.key}>
                    <span>{resource.label}</span>
                    <b>{Math.floor(me!.resources[resource.key]).toLocaleString("fa-IR")}</b>
                  </div>
                ))}
              </div>

              <h3>ساخت‌وساز</h3>
              <div className={styles.buttons}>
                {buildOptions.map((option) => (
                  <button key={option.kind} disabled={busy || gameState.phase !== "playing"} onClick={() => build(option.kind)}>
                    {option.label}
                  </button>
                ))}
              </div>

              <h3>آموزش نیرو</h3>
              <div className={styles.buttons}>
                {unitOptions.map((option) => (
                  <button
                    key={option.kind}
                    disabled={busy || gameState.phase !== "playing"}
                    onClick={() => void act({ type: "train", kind: option.kind })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <h3>مالیات</h3>
              <div className={styles.tax}>
                <input type="range" min="-3" max="4" value={tax} onChange={(event) => setTax(+event.target.value)} />
                <b>{tax}%</b>
              </div>
              <button className={styles.action} disabled={busy || gameState.phase !== "playing"} onClick={() => void act({ type: "tax", value: tax })}>
                اعمال نرخ مالیات
              </button>

              <h3>دادوستد منابع</h3>
              <select className={styles.tradeSelect} value={targetId} onChange={(event) => setTradeTarget(+event.target.value)}>
                {targets.map((kingdom) => <option key={kingdom.id} value={kingdom.id}>{kingdom.name}</option>)}
              </select>
              <select
                className={styles.tradeSelect}
                value={tradeResource}
                onChange={(event) => setTradeResource(event.target.value as ResourceKey)}
              >
                {resourceLabels.map((resource) => <option key={resource.key} value={resource.key}>{resource.label}</option>)}
              </select>
              <input
                className={styles.tradeAmount}
                type="number"
                min="1"
                max="500"
                value={tradeAmount}
                onChange={(event) => setTradeAmount(Math.max(1, Math.min(500, +event.target.value || 1)))}
              />
              <div className={styles.tradeButtons}>
                <button className={styles.action} disabled={busy || !targets.length || gameState.phase !== "playing"} onClick={() => void act({ type: "trade", targetId, resource: tradeResource, amount: tradeAmount })}>
                  ارسال منبع
                </button>
                <button className={styles.action} disabled={busy || !targets.length || gameState.phase !== "playing"} onClick={() => void act({ type: "request", targetId, resource: tradeResource, amount: tradeAmount })}>
                  درخواست منبع
                </button>
              </div>

              {recentRequests.length > 0 && (
                <>
                  <h3>درخواست‌های منابع</h3>
                  {recentRequests.map((request) => (
                    <div className={styles.requestRow} key={request.id}>
                      <span>
                        {gameState.kingdoms.find((kingdom) => kingdom.userId === request.fromUserId)?.name || "قلمرو همسایه"}
                        {" ← "}
                        {gameState.kingdoms.find((kingdom) => kingdom.userId === request.toUserId)?.name || "قلمرو همسایه"}
                        {" · "}{request.amount} {resourceLabels.find((resource) => resource.key === request.resource)?.label || request.resource}
                      </span>
                      <b>{request.status === "pending" ? "در انتظار پاسخ" : request.status === "accepted" ? "پذیرفته شد" : "رد شد"}</b>
                      {request.toUserId === String(userId) && request.status === "pending" && (
                        <div>
                          <button disabled={busy} onClick={() => void act({ type: "respondRequest", requestId: request.id, accept: true })}>پذیرش</button>
                          <button disabled={busy} onClick={() => void act({ type: "respondRequest", requestId: request.id, accept: false })}>رد</button>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}

              <h3>نامه‌نگاری سلطنتی</h3>
              <textarea
                className={styles.letterText}
                value={letterText}
                maxLength={600}
                onChange={(event) => setLetterText(event.target.value)}
                placeholder="نامه‌ای برای پادشاه همسایه بنویس..."
              />
              <button
                className={styles.action}
                disabled={busy || !targets.length || !letterText.trim() || gameState.phase !== "playing"}
                onClick={() => {
                  void act({ type: "letter", targetId, text: letterText });
                  setLetterText("");
                }}
              >
                مهر و ارسال نامه
              </button>
              {letters.slice(-6).map((letter) => (
                <div className={styles.letterCard} key={letter.id}>
                  <b>
                    از {gameState.kingdoms.find((kingdom) => kingdom.userId === letter.fromUserId)?.name || "دربار همسایه"}
                    {" به "}{gameState.kingdoms.find((kingdom) => kingdom.userId === letter.toUserId)?.name || "دربار همسایه"}
                  </b>
                  <p>{letter.text}</p>
                  <small>روز {letter.day} · {letter.read ? "خوانده شده" : "خوانده نشده"}</small>
                  {letter.toUserId === String(userId) && !letter.read && (
                    <button onClick={() => void act({ type: "markLetter", letterId: letter.id })}>خواندم</button>
                  )}
                </div>
              ))}

              <h3>گروه نیروها · {selectedTroops.length} انتخاب‌شده</h3>
              <div className={styles.tradeButtons}>
                <button className={styles.action} disabled={!me!.troops.length} onClick={() => setSelectedTroops(me!.troops.map((troop) => troop.id))}>انتخاب همه</button>
                <button className={styles.action} disabled={!selectedTroops.length} onClick={() => setSelectedTroops([])}>لغو انتخاب</button>
              </div>
              <h3>فرمان نظامی</h3>
              <div className={styles.sieges}>
                {gameState.kingdoms.filter((kingdom) => kingdom.id !== me!.id && kingdom.alive).map((kingdom) => (
                  <div key={kingdom.id}>
                    <button
                      disabled={busy || !me!.troops.length || gameState.phase !== "playing"}
                      onClick={() => moveTroops(kingdom.x, kingdom.y)}
                    >
                      حرکت به سوی {kingdom.name}
                    </button>
                    <button
                      disabled={busy || !me!.troops.length || gameState.phase !== "playing"}
                      onClick={() => void act({ type: "siege", targetId: kingdom.id })}
                    >
                      محاصره
                    </button>
                  </div>
                ))}
                <button className={styles.action} disabled={busy || !me!.troops.length || gameState.phase !== "playing"} onClick={() => moveTroops(me!.x, me!.y)}>بازگشت گروه انتخابی به دفاع از قلعه</button>
              </div>

              {isHost && (
                <button className={styles.endDay} disabled={busy || gameState.phase !== "playing"} onClick={() => void act({ type: "endDay" })}>
                  پایان روز و محاسبهٔ اقتصاد
                </button>
              )}
              {error && <p className={styles.error}>{error}</p>}
              {busy && <small className={styles.busy}>در حال همگام‌سازی...</small>}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
