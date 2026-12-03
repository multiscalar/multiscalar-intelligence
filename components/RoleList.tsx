import Link from "next/link";
import { getRoles, roleHref } from "@/lib/roles";
import styles from "./company.module.css";

// The open roles as ruled rows (title, team, place), each opening its page;
// on the company page and the careers page alike.
export default function RoleList() {
  return (
    <ul className={styles.roles}>
      {getRoles().map((role) => (
        <li key={role.slug}>
          <Link href={roleHref(role)}>
            <span className={styles.roleTitle}>{role.title}</span>
            <span className={styles.roleMeta}>{role.team}</span>
            <span className={styles.roleMeta}>{role.location}</span>
            <span className={styles.apply}>View role</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
