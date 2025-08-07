'use client'

import styles from "./page.module.scss";
import { Chat } from "../components/Chat/Chat";
import { CounterComponent } from "../components/Counter/Counter";
import { UserList } from "../components/List/UserLIst";

export default function Home() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.userList}><UserList /></div>
      <div className={styles.row}>
        <Chat />
        <CounterComponent />
      </div>
    </div>
  );
}
